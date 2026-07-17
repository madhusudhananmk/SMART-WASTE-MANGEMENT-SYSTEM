from flask import Blueprint, request
from flask_jwt_extended import jwt_required
from datetime import datetime
from app import db
from app.models.truck import Truck
from app.utils.helpers import success_response, error_response, paginate_query, role_required

truck_bp = Blueprint('trucks', __name__)


@truck_bp.route('/', methods=['GET'])
@jwt_required()
def list_trucks():
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    status = request.args.get('status')
    fuel_type = request.args.get('fuel_type')

    query = Truck.query
    if status:
        query = query.filter_by(status=status)
    if fuel_type:
        query = query.filter_by(fuel_type=fuel_type)

    return success_response(paginate_query(query, page, per_page))


@truck_bp.route('/<int:truck_id>', methods=['GET'])
@jwt_required()
def get_truck(truck_id):
    truck = Truck.query.get_or_404(truck_id)
    return success_response(truck.to_dict())


@truck_bp.route('/', methods=['POST'])
@role_required('admin')
def create_truck():
    data = request.get_json()
    required = ['truck_code', 'plate_number']
    for f in required:
        if not data.get(f):
            return error_response(f'{f} is required')

    if Truck.query.filter_by(truck_code=data['truck_code']).first():
        return error_response('Truck code already exists')
    if Truck.query.filter_by(plate_number=data['plate_number']).first():
        return error_response('Plate number already exists')

    truck = Truck(
        truck_code=data['truck_code'],
        plate_number=data['plate_number'],
        model=data.get('model'),
        capacity_kg=data.get('capacity_kg', 5000),
        fuel_capacity_liters=data.get('fuel_capacity_liters', 100),
        fuel_type=data.get('fuel_type', 'diesel'),
        status=data.get('status', 'available'),
        latitude=data.get('latitude'),
        longitude=data.get('longitude'),
    )
    db.session.add(truck)
    db.session.commit()
    return success_response(truck.to_dict(), 'Truck created', 201)


@truck_bp.route('/<int:truck_id>', methods=['PUT'])
@role_required('admin')
def update_truck(truck_id):
    truck = Truck.query.get_or_404(truck_id)
    data = request.get_json()

    updatable = ['model', 'capacity_kg', 'current_load_kg', 'fuel_capacity_liters',
                 'current_fuel_liters', 'fuel_type', 'status', 'latitude', 'longitude']
    for field in updatable:
        if field in data:
            setattr(truck, field, data[field])

    db.session.commit()
    return success_response(truck.to_dict(), 'Truck updated')


@truck_bp.route('/<int:truck_id>', methods=['DELETE'])
@role_required('admin')
def delete_truck(truck_id):
    truck = Truck.query.get_or_404(truck_id)
    db.session.delete(truck)
    db.session.commit()
    return success_response(message='Truck deleted')


@truck_bp.route('/available', methods=['GET'])
@jwt_required()
def available_trucks():
    trucks = Truck.query.filter_by(status='available').all()
    return success_response([t.to_dict() for t in trucks])


@truck_bp.route('/<int:truck_id>/location', methods=['PUT'])
@role_required('admin', 'supervisor', 'driver')
def update_location(truck_id):
    truck = Truck.query.get_or_404(truck_id)
    data = request.get_json()
    truck.latitude = data.get('latitude', truck.latitude)
    truck.longitude = data.get('longitude', truck.longitude)
    db.session.commit()
    return success_response(truck.to_dict(), 'Location updated')
