from flask import Blueprint, request
from flask_jwt_extended import jwt_required
from app import db
from app.models.driver import Driver
from app.models.user import User
from app.utils.helpers import success_response, error_response, paginate_query, role_required

driver_bp = Blueprint('drivers', __name__)


@driver_bp.route('/', methods=['GET'])
@jwt_required()
def list_drivers():
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    status = request.args.get('status')

    query = Driver.query
    if status:
        query = query.filter_by(status=status)

    return success_response(paginate_query(query, page, per_page))


@driver_bp.route('/<int:driver_id>', methods=['GET'])
@jwt_required()
def get_driver(driver_id):
    driver = Driver.query.get_or_404(driver_id)
    return success_response(driver.to_dict())


@driver_bp.route('/', methods=['POST'])
@role_required('admin')
def create_driver():
    data = request.get_json()
    required = ['user_id', 'employee_id']
    for f in required:
        if not data.get(f):
            return error_response(f'{f} is required')

    if Driver.query.filter_by(user_id=data['user_id']).first():
        return error_response('User already has a driver profile')
    if Driver.query.filter_by(employee_id=data['employee_id']).first():
        return error_response('Employee ID already exists')

    user = User.query.get(data['user_id'])
    if not user:
        return error_response('User not found', 404)

    driver = Driver(
        user_id=data['user_id'],
        employee_id=data['employee_id'],
        license_number=data.get('license_number'),
        license_expiry=data.get('license_expiry'),
        assigned_truck_id=data.get('assigned_truck_id'),
        shift_start=data.get('shift_start', '06:00:00'),
        shift_end=data.get('shift_end', '14:00:00'),
    )
    db.session.add(driver)
    db.session.commit()
    return success_response(driver.to_dict(), 'Driver created', 201)


@driver_bp.route('/<int:driver_id>', methods=['PUT'])
@role_required('admin')
def update_driver(driver_id):
    driver = Driver.query.get_or_404(driver_id)
    data = request.get_json()

    updatable = ['license_number', 'license_expiry', 'assigned_truck_id',
                 'shift_start', 'shift_end', 'status']
    for field in updatable:
        if field in data:
            setattr(driver, field, data[field])

    db.session.commit()
    return success_response(driver.to_dict(), 'Driver updated')


@driver_bp.route('/<int:driver_id>', methods=['DELETE'])
@role_required('admin')
def delete_driver(driver_id):
    driver = Driver.query.get_or_404(driver_id)
    db.session.delete(driver)
    db.session.commit()
    return success_response(message='Driver deleted')


@driver_bp.route('/available', methods=['GET'])
@jwt_required()
def available_drivers():
    drivers = Driver.query.filter_by(status='active').all()
    return success_response([d.to_dict() for d in drivers])
