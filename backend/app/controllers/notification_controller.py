from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.notification import Notification
from app.utils.helpers import success_response, error_response, paginate_query

notification_bp = Blueprint('notifications', __name__)


@notification_bp.route('/', methods=['GET'])
@jwt_required()
def list_notifications():
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    unread_only = request.args.get('unread_only', 'false') == 'true'

    query = Notification.query.order_by(Notification.created_at.desc())
    if unread_only:
        query = query.filter_by(is_read=False)

    return success_response(paginate_query(query, page, per_page))


@notification_bp.route('/unread-count', methods=['GET'])
@jwt_required()
def unread_count():
    count = Notification.query.filter_by(is_read=False).count()
    return success_response({'count': count})


@notification_bp.route('/<int:notif_id>/read', methods=['PUT'])
@jwt_required()
def mark_read(notif_id):
    notif = Notification.query.get_or_404(notif_id)
    notif.is_read = True
    db.session.commit()
    return success_response(notif.to_dict())


@notification_bp.route('/read-all', methods=['PUT'])
@jwt_required()
def mark_all_read():
    Notification.query.filter_by(is_read=False).update({'is_read': True})
    db.session.commit()
    return success_response(message='All notifications marked as read')


@notification_bp.route('/', methods=['POST'])
@jwt_required()
def create_notification():
    data = request.get_json()
    notif = Notification(
        user_id=data.get('user_id'),
        title=data.get('title'),
        message=data.get('message'),
        notification_type=data.get('notification_type', 'info'),
        priority=data.get('priority', 'medium'),
    )
    db.session.add(notif)
    db.session.commit()
    return success_response(notif.to_dict(), 'Notification created', 201)
