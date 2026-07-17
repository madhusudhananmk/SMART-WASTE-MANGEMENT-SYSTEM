from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime, date, timedelta
from sqlalchemy import func
from app import db
from app.models.waste_bin import WasteBin
from app.models.truck import Truck
from app.models.driver import Driver
from app.models.route import Route, RouteBin
from app.models.collection import CollectionHistory, SensorReading
from app.models.notification import Notification
from app.models.prediction import WastePrediction
from app.models.user import User
from app.utils.helpers import success_response, error_response

dashboard_bp = Blueprint('dashboard', __name__)


@dashboard_bp.route('/overview', methods=['GET'])
@jwt_required()
def overview():
    today = date.today()
    week_ago = today - timedelta(days=7)

    total_bins = WasteBin.query.count()
    overflowing_bins = WasteBin.query.filter_by(status='overflowing').count()
    active_bins = WasteBin.query.filter_by(status='active').count()

    total_trucks = Truck.query.count()
    available_trucks = Truck.query.filter_by(status='available').count()
    on_route_trucks = Truck.query.filter_by(status='on_route').count()
    maintenance_trucks = Truck.query.filter_by(status='maintenance').count()

    total_drivers = Driver.query.count()
    on_duty_drivers = Driver.query.filter_by(status='on_duty').count()

    today_collections = CollectionHistory.query.filter(
        func.date(CollectionHistory.collection_time) == today
    ).count()

    today_waste = db.session.query(
        func.coalesce(func.sum(CollectionHistory.waste_collected_kg), 0)
    ).filter(func.date(CollectionHistory.collection_time) == today).scalar()

    weekly_waste = db.session.query(
        func.coalesce(func.sum(CollectionHistory.waste_collected_kg), 0)
    ).filter(func.date(CollectionHistory.collection_time) >= week_ago).scalar()

    pending_routes = Route.query.filter(
        Route.scheduled_date == today,
        Route.status.in_(['planned', 'in_progress'])
    ).count()

    completed_routes = Route.query.filter(
        Route.scheduled_date == today,
        Route.status == 'completed'
    ).count()

    unread_notifications = Notification.query.filter_by(is_read=False).count()

    avg_fill = db.session.query(
        func.coalesce(func.avg(WasteBin.current_fill_level), 0)
    ).filter(WasteBin.status == 'active').scalar()

    return success_response({
        'bins': {
            'total': total_bins,
            'active': active_bins,
            'overflowing': overflowing_bins,
            'avg_fill_level': round(float(avg_fill), 1),
        },
        'trucks': {
            'total': total_trucks,
            'available': available_trucks,
            'on_route': on_route_trucks,
            'maintenance': maintenance_trucks,
        },
        'drivers': {
            'total': total_drivers,
            'on_duty': on_duty_drivers,
        },
        'collections': {
            'today_count': today_collections,
            'today_waste_kg': round(float(today_waste), 1),
            'weekly_waste_kg': round(float(weekly_waste), 1),
        },
        'routes': {
            'pending': pending_routes,
            'completed': completed_routes,
        },
        'notifications_unread': unread_notifications,
    })


@dashboard_bp.route('/waste-trend', methods=['GET'])
@jwt_required()
def waste_trend():
    days = request.args.get('days', 30, type=int)
    start_date = date.today() - timedelta(days=days)

    results = db.session.query(
        func.date(CollectionHistory.collection_time).label('day'),
        func.sum(CollectionHistory.waste_collected_kg).label('total_waste'),
        func.count(CollectionHistory.id).label('collection_count'),
    ).filter(
        func.date(CollectionHistory.collection_time) >= start_date
    ).group_by(
        func.date(CollectionHistory.collection_time)
    ).order_by('day').all()

    return success_response({
        'labels': [str(r.day) for r in results],
        'waste_kg': [round(float(r.total_waste), 1) for r in results],
        'collection_count': [r.collection_count for r in results],
    })


@dashboard_bp.route('/fuel-consumption', methods=['GET'])
@jwt_required()
def fuel_consumption():
    from app.models.truck import Truck as TruckModel
    trucks = TruckModel.query.all()
    data = [{
        'truck_code': t.truck_code,
        'fuel_percentage': t.fuel_percentage,
        'fuel_type': t.fuel_type,
        'status': t.status,
    } for t in trucks]

    return success_response(data)


@dashboard_bp.route('/truck-utilization', methods=['GET'])
@jwt_required()
def truck_utilization():
    from app.models.truck import Truck as TruckModel
    trucks = TruckModel.query.all()
    data = [{
        'truck_code': t.truck_code,
        'load_percentage': t.load_percentage,
        'capacity_kg': float(t.capacity_kg),
        'current_load_kg': float(t.current_load_kg),
        'status': t.status,
    } for t in trucks]
    return success_response(data)


@dashboard_bp.route('/collection-performance', methods=['GET'])
@jwt_required()
def collection_performance():
    week_ago = date.today() - timedelta(days=7)
    results = db.session.query(
        Truck.truck_code,
        func.count(CollectionHistory.id).label('collections'),
        func.sum(CollectionHistory.waste_collected_kg).label('total_waste'),
        func.avg(CollectionHistory.duration_seconds).label('avg_duration'),
    ).join(Truck, Truck.id == CollectionHistory.truck_id).filter(
        func.date(CollectionHistory.collection_time) >= week_ago
    ).group_by(Truck.truck_code).all()

    return success_response([{
        'truck_code': r.truck_code,
        'collections': r.collections,
        'total_waste_kg': round(float(r.total_waste), 1) if r.total_waste else 0,
        'avg_duration_sec': round(float(r.avg_duration), 1) if r.avg_duration else 0,
    } for r in results])


@dashboard_bp.route('/zone-stats', methods=['GET'])
@jwt_required()
def zone_stats():
    results = db.session.query(
        WasteBin.zone,
        func.count(WasteBin.id).label('bin_count'),
        func.avg(WasteBin.current_fill_level).label('avg_fill'),
        func.sum(
            db.case((WasteBin.status == 'overflowing', 1), else_=0)
        ).label('overflow_count'),
    ).group_by(WasteBin.zone).all()

    return success_response([{
        'zone': r.zone,
        'bin_count': r.bin_count,
        'avg_fill_level': round(float(r.avg_fill), 1) if r.avg_fill else 0,
        'overflow_count': int(r.overflow_count) if r.overflow_count else 0,
    } for r in results])


@dashboard_bp.route('/bin-type-distribution', methods=['GET'])
@jwt_required()
def bin_type_distribution():
    results = db.session.query(
        WasteBin.bin_type,
        func.count(WasteBin.id).label('count'),
    ).group_by(WasteBin.bin_type).all()

    return success_response({
        'labels': [r.bin_type for r in results],
        'counts': [r.count for r in results],
    })
