from flask import Blueprint
from flask_jwt_extended import jwt_required
from app.models.waste_bin import WasteBin
from app.models.truck import Truck
from app.models.route import Route, RouteBin
from app.utils.helpers import success_response

map_bp = Blueprint('map', __name__)


@map_bp.route('/all-data', methods=['GET'])
@jwt_required()
def get_all_map_data():
    bins = WasteBin.query.filter(WasteBin.latitude.isnot(None)).all()
    trucks = Truck.query.filter(Truck.latitude.isnot(None)).all()

    active_routes = Route.query.filter(
        Route.status.in_(['planned', 'in_progress'])
    ).all()

    routes_data = []
    for route in active_routes:
        route_bins = RouteBin.query.filter_by(route_id=route.id)\
            .order_by(RouteBin.sequence_order).all()
        bin_coords = []
        for rb in route_bins:
            b = WasteBin.query.get(rb.bin_id)
            if b:
                bin_coords.append({
                    'bin_id': b.id,
                    'bin_code': b.bin_code,
                    'latitude': float(b.latitude),
                    'longitude': float(b.longitude),
                    'sequence': rb.sequence_order,
                    'status': rb.collection_status,
                })
        routes_data.append({
            **route.to_dict(),
            'waypoints': bin_coords,
        })

    return success_response({
        'bins': [b.to_dict() for b in bins],
        'trucks': [t.to_dict() for t in trucks],
        'routes': routes_data,
    })


@map_bp.route('/bins', methods=['GET'])
@jwt_required()
def get_bin_locations():
    bins = WasteBin.query.filter(WasteBin.latitude.isnot(None)).all()
    return success_response([{
        'id': b.id,
        'bin_code': b.bin_code,
        'latitude': float(b.latitude),
        'longitude': float(b.longitude),
        'current_fill_level': float(b.current_fill_level),
        'status': b.status,
        'bin_type': b.bin_type,
        'zone': b.zone,
    } for b in bins])


@map_bp.route('/trucks', methods=['GET'])
@jwt_required()
def get_truck_locations():
    trucks = Truck.query.filter(Truck.latitude.isnot(None)).all()
    return success_response([{
        'id': t.id,
        'truck_code': t.truck_code,
        'latitude': float(t.latitude),
        'longitude': float(t.longitude),
        'status': t.status,
        'load_percentage': t.load_percentage,
        'fuel_percentage': t.fuel_percentage,
    } for t in trucks])
