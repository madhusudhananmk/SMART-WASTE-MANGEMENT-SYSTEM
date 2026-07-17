from flask import Blueprint, request
from flask_jwt_extended import create_access_token, create_refresh_token, jwt_required, get_jwt_identity
from datetime import datetime
from app import db
from app.models.user import User, UserActivityLog
from app.utils.helpers import success_response, error_response, role_required

auth_bp = Blueprint('auth', __name__)


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    if not data:
        return error_response('No data provided')

    username = data.get('username', '').strip()
    password = data.get('password', '')

    if not username or not password:
        return error_response('Username and password required')

    user = User.query.filter(
        (User.username == username) | (User.email == username)
    ).first()

    if not user or not user.check_password(password):
        return error_response('Invalid credentials', 401)

    if not user.is_active:
        return error_response('Account is disabled', 403)

    user.last_login = datetime.utcnow()
    log = UserActivityLog(user_id=user.id, action='login', ip_address=request.remote_addr)
    db.session.add(log)
    db.session.commit()

    access_token = create_access_token(identity=str(user.id))
    refresh_token = create_refresh_token(identity=str(user.id))

    return success_response({
        'user': user.to_dict(),
        'access_token': access_token,
        'refresh_token': refresh_token,
    }, 'Login successful')


@auth_bp.route('/refresh', methods=['POST'])
@jwt_required(refresh=True)
def refresh():
    identity = get_jwt_identity()
    access_token = create_access_token(identity=str(identity))
    return success_response({'access_token': access_token})


@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def get_profile():
    user_id = get_jwt_identity()
    user = User.query.get(int(user_id))
    if not user:
        return error_response('User not found', 404)
    return success_response(user.to_dict())


@auth_bp.route('/update-profile', methods=['PUT'])
@jwt_required()
def update_profile():
    user_id = get_jwt_identity()
    user = User.query.get(int(user_id))
    if not user:
        return error_response('User not found', 404)

    data = request.get_json()
    if not data:
        return error_response('No data provided')

    if 'username' in data and data['username'] != user.username:
        if User.query.filter_by(username=data['username']).first():
            return error_response('Username already taken')
        user.username = data['username']

    if 'email' in data and data['email'] != user.email:
        if User.query.filter_by(email=data['email']).first():
            return error_response('Email already taken')
        user.email = data['email']

    if 'full_name' in data:
        user.full_name = data['full_name']
    if 'phone' in data:
        user.phone = data['phone']

    db.session.commit()
    return success_response(user.to_dict(), 'Profile updated')


@auth_bp.route('/change-password', methods=['PUT'])
@jwt_required()
def change_password():
    user_id = get_jwt_identity()
    user = User.query.get(int(user_id))
    if not user:
        return error_response('User not found', 404)

    data = request.get_json()
    current_password = data.get('current_password', '')
    new_password = data.get('new_password', '')

    if not current_password or not new_password:
        return error_response('Current and new password required')

    if not user.check_password(current_password):
        return error_response('Current password is incorrect')

    if len(new_password) < 6:
        return error_response('New password must be at least 6 characters')

    user.set_password(new_password)
    db.session.commit()
    return success_response(user.to_dict(), 'Password changed successfully')


@auth_bp.route('/register', methods=['POST'])
@role_required('admin')
def register():
    data = request.get_json()
    if not data:
        return error_response('No data provided')

    required = ['username', 'email', 'password', 'full_name', 'role']
    for field in required:
        if not data.get(field):
            return error_response(f'{field} is required')

    if User.query.filter_by(username=data['username']).first():
        return error_response('Username already exists')
    if User.query.filter_by(email=data['email']).first():
        return error_response('Email already exists')

    user = User(
        username=data['username'],
        email=data['email'],
        full_name=data['full_name'],
        role=data['role'],
        phone=data.get('phone'),
    )
    user.set_password(data['password'])
    db.session.add(user)
    db.session.commit()

    return success_response(user.to_dict(), 'User registered successfully', 201)


@auth_bp.route('/users', methods=['GET'])
@role_required('admin', 'supervisor')
def list_users():
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    role_filter = request.args.get('role')

    query = User.query
    if role_filter:
        query = query.filter_by(role=role_filter)

    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    return success_response({
        'items': [u.to_dict() for u in pagination.items],
        'total': pagination.total,
        'pages': pagination.pages,
        'current_page': pagination.page,
    })


@auth_bp.route('/users/<int:user_id>/toggle-active', methods=['PUT'])
@role_required('admin')
def toggle_user_active(user_id):
    user = User.query.get(user_id)
    if not user:
        return error_response('User not found', 404)
    user.is_active = not user.is_active
    db.session.commit()
    return success_response(user.to_dict(), f'User {"activated" if user.is_active else "deactivated"}')
