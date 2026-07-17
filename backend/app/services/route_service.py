import math
import itertools
from datetime import datetime, date, time
from app import db
from app.models.waste_bin import WasteBin
from app.models.truck import Truck
from app.models.driver import Driver
from app.models.route import Route, RouteBin
from app.models.prediction import WastePrediction
from app.utils.helpers import haversine_distance


class RouteOptimizationService:
    """Optimized route generation using nearest-neighbor heuristic and 2-opt improvement."""

    @staticmethod
    def optimize_route(zone, truck_id=None, driver_id=None):
        bins = WasteBin.query.filter(
            WasteBin.zone == zone,
            WasteBin.status.in_(['active', 'overflowing']),
        ).order_by(WasteBin.current_fill_level.desc()).all()

        if not bins:
            return None

        if not truck_id:
            truck = Truck.query.filter_by(status='available').first()
            if not truck:
                return None
            truck_id = truck.id
        else:
            truck = Truck.query.get(truck_id)

        if not driver_id:
            driver = Driver.query.filter_by(status='active').first()
            if driver:
                driver_id = driver.id

        depot_lat = float(truck.latitude) if truck and truck.latitude else 28.6200
        depot_lon = float(truck.longitude) if truck and truck.longitude else 77.2100

        route_code = f"RT-{datetime.now().strftime('%Y%m%d%H%M%S')[-6:]}"

        if len(bins) <= 6:
            optimized_order = RouteOptimizationService._tsp_exact(bins, depot_lat, depot_lon)
        else:
            optimized_order = RouteOptimizationService._nearest_neighbor_heuristic(bins, depot_lat, depot_lon)
            optimized_order = RouteOptimizationService._two_opt_improve(optimized_order, depot_lat, depot_lon)

        total_distance = 0
        for i, bin_obj in enumerate(optimized_order):
            if i == 0:
                dist = haversine_distance(depot_lat, depot_lon,
                                          float(bin_obj.latitude), float(bin_obj.longitude))
            else:
                prev = optimized_order[i - 1]
                dist = haversine_distance(float(prev.latitude), float(prev.longitude),
                                          float(bin_obj.latitude), float(bin_obj.longitude))
            total_distance += dist

        dist_back = haversine_distance(
            float(optimized_order[-1].latitude), float(optimized_order[-1].longitude),
            depot_lat, depot_lon
        )
        total_distance += dist_back

        avg_speed_kmh = 25
        duration_min = int((total_distance / avg_speed_kmh) * 60 + len(bins) * 8)

        fuel_per_km = 0.45 if truck and truck.fuel_type != 'electric' else 0.15
        fuel_estimate = round(total_distance * fuel_per_km, 2)

        score = max(0, min(100,
            50 + (len(bins) * 3) - (total_distance * 0.5) + (10 if all(
                float(b.current_fill_level) > 60 for b in optimized_order
            ) else 0)
        ))

        route = Route(
            route_code=route_code,
            route_name=f"{zone} Optimized Collection",
            zone=zone,
            assigned_truck_id=truck_id,
            assigned_driver_id=driver_id,
            planned_distance_km=round(total_distance, 2),
            estimated_duration_min=duration_min,
            scheduled_date=date.today(),
            scheduled_start=time(6, 30),
            status='planned',
            optimization_score=round(score, 2),
            fuel_estimate_liters=fuel_estimate,
        )
        db.session.add(route)
        db.session.flush()

        current_time = time(6, 30)
        for idx, bin_obj in enumerate(optimized_order):
            route_bin = RouteBin(
                route_id=route.id,
                bin_id=bin_obj.id,
                sequence_order=idx + 1,
                estimated_arrival=current_time,
                collection_status='pending',
            )
            db.session.add(route_bin)
            current_time = RouteOptimizationService._add_minutes(current_time, 12)

        db.session.commit()
        return route

    @staticmethod
    def _nearest_neighbor_heuristic(bins, depot_lat, depot_lon):
        unvisited = list(bins)
        route = []
        current_lat, current_lon = depot_lat, depot_lon

        while unvisited:
            nearest = min(unvisited,
                key=lambda b: haversine_distance(current_lat, current_lon,
                                                 float(b.latitude), float(b.longitude)))
            route.append(nearest)
            current_lat, current_lon = float(nearest.latitude), float(nearest.longitude)
            unvisited.remove(nearest)

        return route

    @staticmethod
    def _tsp_exact(bins, depot_lat, depot_lon):
        best_route = None
        best_distance = float('inf')

        for perm in itertools.permutations(bins):
            dist = 0
            current_lat, current_lon = depot_lat, depot_lon
            for b in perm:
                dist += haversine_distance(current_lat, current_lon,
                                           float(b.latitude), float(b.longitude))
                current_lat, current_lon = float(b.latitude), float(b.longitude)
            dist += haversine_distance(current_lat, current_lon, depot_lat, depot_lon)

            if dist < best_distance:
                best_distance = dist
                best_route = list(perm)

        return best_route

    @staticmethod
    def _two_opt_improve(route, depot_lat, depot_lon):
        improved = True
        best = list(route)

        while improved:
            improved = False
            for i in range(1, len(best) - 1):
                for j in range(i + 1, len(best)):
                    new_route = best[:i] + best[i:j + 1][::-1] + best[j + 1:]

                    if RouteOptimizationService._total_distance(new_route, depot_lat, depot_lon) < \
                       RouteOptimizationService._total_distance(best, depot_lat, depot_lon):
                        best = new_route
                        improved = True
        return best

    @staticmethod
    def _total_distance(route, depot_lat, depot_lon):
        if not route:
            return 0
        dist = haversine_distance(depot_lat, depot_lon,
                                  float(route[0].latitude), float(route[0].longitude))
        for i in range(1, len(route)):
            dist += haversine_distance(float(route[i-1].latitude), float(route[i-1].longitude),
                                       float(route[i].latitude), float(route[i].longitude))
        dist += haversine_distance(float(route[-1].latitude), float(route[-1].longitude),
                                   depot_lat, depot_lon)
        return dist

    @staticmethod
    def generate_all_routes():
        zones = db.session.query(WasteBin.zone).distinct().all()
        routes = []
        for (zone,) in zones:
            if zone:
                route = RouteOptimizationService.optimize_route(zone)
                if route:
                    routes.append(route)
        return routes

    @staticmethod
    def _add_minutes(t, minutes):
        full = datetime.combine(date.today(), t) + __import__('datetime').timedelta(minutes=minutes)
        return full.time()
