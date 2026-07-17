from flask import Blueprint, request
from flask_jwt_extended import jwt_required
from datetime import datetime
from app import db
from app.models.waste_bin import WasteBin
from app.utils.helpers import success_response, error_response, paginate_query, role_required

bin_bp = Blueprint('bins', __name__)


@bin_bp.route('/', methods=['GET'])
@jwt_required()
def list_bins():
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    zone = request.args.get('zone')
    status = request.args.get('status')
    bin_type = request.args.get('bin_type')
    search = request.args.get('search')

    query = WasteBin.query
    if zone:
        query = query.filter_by(zone=zone)
    if status:
        query = query.filter_by(status=status)
    if bin_type:
        query = query.filter_by(bin_type=bin_type)
    if search:
        query = query.filter(
            db.or_(WasteBin.bin_code.contains(search), WasteBin.address.contains(search))
        )

    query = query.order_by(WasteBin.current_fill_level.desc())
    return success_response(paginate_query(query, page, per_page))


@bin_bp.route('/<int:bin_id>', methods=['GET'])
@jwt_required()
def get_bin(bin_id):
    bin_obj = WasteBin.query.get_or_404(bin_id)
    return success_response(bin_obj.to_dict())


@bin_bp.route('/', methods=['POST'])
@role_required('admin', 'supervisor')
def create_bin():
    data = request.get_json()
    required = ['bin_code', 'latitude', 'longitude']
    for f in required:
        if not data.get(f):
            return error_response(f'{f} is required')

    if WasteBin.query.filter_by(bin_code=data['bin_code']).first():
        return error_response('Bin code already exists')

    bin_obj = WasteBin(
        bin_code=data['bin_code'],
        latitude=data['latitude'],
        longitude=data['longitude'],
        address=data.get('address'),
        zone=data.get('zone'),
        capacity_kg=data.get('capacity_kg', 100),
        current_fill_level=data.get('current_fill_level', 0),
        bin_type=data.get('bin_type', 'general'),
        status=data.get('status', 'active'),
    )
    db.session.add(bin_obj)
    db.session.commit()
    return success_response(bin_obj.to_dict(), 'Bin created', 201)


@bin_bp.route('/<int:bin_id>', methods=['PUT'])
@role_required('admin', 'supervisor')
def update_bin(bin_id):
    bin_obj = WasteBin.query.get_or_404(bin_id)
    data = request.get_json()

    updatable = ['address', 'zone', 'capacity_kg', 'current_fill_level', 'bin_type', 'status', 'latitude', 'longitude']
    for field in updatable:
        if field in data:
            setattr(bin_obj, field, data[field])

    if float(bin_obj.current_fill_level) >= 90:
        bin_obj.status = 'overflowing'

    db.session.commit()
    return success_response(bin_obj.to_dict(), 'Bin updated')


@bin_bp.route('/<int:bin_id>', methods=['DELETE'])
@role_required('admin')
def delete_bin(bin_id):
    bin_obj = WasteBin.query.get_or_404(bin_id)
    db.session.delete(bin_obj)
    db.session.commit()
    return success_response(message='Bin deleted')


@bin_bp.route('/zones', methods=['GET'])
@jwt_required()
def get_zones():
    zones = db.session.query(WasteBin.zone).distinct().filter(WasteBin.zone.isnot(None)).all()
    return success_response([z[0] for z in zones])


@bin_bp.route('/overflowing', methods=['GET'])
@jwt_required()
def overflowing_bins():
    bins = WasteBin.query.filter_by(status='overflowing').all()
    return success_response([b.to_dict() for b in bins])


@bin_bp.route('/<int:bin_id>/sensor-data', methods=['POST'])
@jwt_required()
def add_sensor_data(bin_id):
    bin_obj = WasteBin.query.get_or_404(bin_id)
    data = request.get_json()

    from app.models.collection import SensorReading
    reading = SensorReading(
        bin_id=bin_id,
        fill_level=data.get('fill_level'),
        temperature=data.get('temperature'),
        weight_kg=data.get('weight_kg'),
        battery_level=data.get('battery_level'),
    )
    db.session.add(reading)

    if data.get('fill_level') is not None:
        bin_obj.current_fill_level = data['fill_level']
        if float(data['fill_level']) >= 90:
            bin_obj.status = 'overflowing'
        elif bin_obj.status == 'overflowing':
            bin_obj.status = 'active'

    db.session.commit()
    return success_response(reading.to_dict(), 'Sensor data recorded', 201)


@bin_bp.route('/<int:bin_id>/sensor-history', methods=['GET'])
@jwt_required()
def sensor_history(bin_id):
    from app.models.collection import SensorReading
    limit = request.args.get('limit', 50, type=int)
    readings = SensorReading.query.filter_by(bin_id=bin_id)\
        .order_by(SensorReading.reading_time.desc()).limit(limit).all()
    return success_response([r.to_dict() for r in readings])
