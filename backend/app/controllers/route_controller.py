from flask import Blueprint, request
from flask_jwt_extended import jwt_required
from datetime import date
from app import db
from app.models.route import Route, RouteBin
from app.services.route_service import RouteOptimizationService
from app.utils.helpers import success_response, error_response, paginate_query, role_required

route_bp = Blueprint('routes', __name__)


@route_bp.route('/', methods=['GET'])
@jwt_required()
def list_routes():
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    status = request.args.get('status')
    zone = request.args.get('zone')
    scheduled_date = request.args.get('scheduled_date')

    query = Route.query
    if status:
        query = query.filter_by(status=status)
    if zone:
        query = query.filter_by(zone=zone)
    if scheduled_date:
        query = query.filter_by(scheduled_date=scheduled_date)

    query = query.order_by(Route.created_at.desc())
    return success_response(paginate_query(query, page, per_page))


@route_bp.route('/<int:route_id>', methods=['GET'])
@jwt_required()
def get_route(route_id):
    route = Route.query.get_or_404(route_id)
    route_data = route.to_dict()
    route_data['bins'] = [rb.to_dict() for rb in route.route_bins.order_by(RouteBin.sequence_order).all()]
    return success_response(route_data)


@route_bp.route('/optimize', methods=['POST'])
@role_required('admin', 'supervisor')
def optimize_route():
    data = request.get_json()
    zone = data.get('zone')
    truck_id = data.get('truck_id')
    driver_id = data.get('driver_id')

    if not zone:
        return error_response('Zone is required')

    route = RouteOptimizationService.optimize_route(zone, truck_id, driver_id)
    if not route:
        return error_response('Could not optimize route. No bins found or no trucks available.')

    route_data = route.to_dict()
    route_data['bins'] = [rb.to_dict() for rb in route.route_bins.order_by(RouteBin.sequence_order).all()]
    return success_response(route_data, 'Route optimized successfully')


@route_bp.route('/generate-all', methods=['POST'])
@role_required('admin')
def generate_all_routes():
    routes = RouteOptimizationService.generate_all_routes()
    return success_response(
        [r.to_dict() for r in routes],
        f'{len(routes)} routes generated'
    )


@route_bp.route('/<int:route_id>/start', methods=['PUT'])
@role_required('admin', 'supervisor', 'driver')
def start_route(route_id):
    route = Route.query.get_or_404(route_id)
    if route.status != 'planned':
        return error_response('Route is not in planned status')
    route.status = 'in_progress'
    db.session.commit()
    return success_response(route.to_dict(), 'Route started')


@route_bp.route('/<int:route_id>/complete', methods=['PUT'])
@role_required('admin', 'supervisor', 'driver')
def complete_route(route_id):
    route = Route.query.get_or_404(route_id)
    route.status = 'completed'
    db.session.commit()
    return success_response(route.to_dict(), 'Route completed')


@route_bp.route('/<int:route_id>/bins/<int:route_bin_id>/collect', methods=['PUT'])
@role_required('driver')
def collect_bin(route_id, route_bin_id):
    from app.models.waste_bin import WasteBin
    from app.models.collection import CollectionHistory
    from datetime import datetime

    route_bin = RouteBin.query.get_or_404(route_bin_id)
    data = request.get_json() or {}

    route_bin.collection_status = 'collected'
    route_bin.waste_collected_kg = data.get('waste_collected_kg', 0)

    bin_obj = WasteBin.query.get(route_bin.bin_id)
    if bin_obj:
        fill_before = float(bin_obj.current_fill_level)
        collected = float(route_bin.waste_collected_kg)
        fill_after = max(0, fill_before - (collected / float(bin_obj.capacity_kg) * 100))
        bin_obj.current_fill_level = round(fill_after, 2)
        bin_obj.last_collected = datetime.utcnow()
        if bin_obj.status == 'overflowing' and fill_after < 90:
            bin_obj.status = 'active'

        history = CollectionHistory(
            bin_id=bin_obj.id,
            truck_id=data.get('truck_id'),
            driver_id=data.get('driver_id'),
            route_id=route_id,
            waste_collected_kg=collected,
            bin_fill_before=fill_before,
            bin_fill_after=round(fill_after, 2),
            latitude=bin_obj.latitude,
            longitude=bin_obj.longitude,
        )
        db.session.add(history)

    db.session.commit()
    return success_response(route_bin.to_dict(), 'Bin collection recorded')


@route_bp.route('/today', methods=['GET'])
@jwt_required()
def today_routes():
    routes = Route.query.filter_by(scheduled_date=date.today()).order_by(Route.scheduled_start).all()
    return success_response([r.to_dict() for r in routes])
