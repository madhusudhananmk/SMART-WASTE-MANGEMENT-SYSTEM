from flask import Blueprint, request, Response
from flask_jwt_extended import jwt_required
from datetime import datetime, date, timedelta
from sqlalchemy import func
from app import db
from app.models.collection import CollectionHistory
from app.models.truck import Truck
from app.models.waste_bin import WasteBin
from app.utils.helpers import success_response, error_response, role_required

report_bp = Blueprint('reports', __name__)


@report_bp.route('/daily', methods=['GET'])
@jwt_required()
def daily_report():
    report_date = request.args.get('date', date.today().isoformat())
    if isinstance(report_date, str):
        report_date = date.fromisoformat(report_date)

    collections = CollectionHistory.query.filter(
        func.date(CollectionHistory.collection_time) == report_date
    ).all()

    total_waste = sum(float(c.waste_collected_kg) for c in collections)
    total_bins = len(set(c.bin_id for c in collections))
    total_duration = sum(c.duration_seconds or 0 for c in collections)

    by_truck = db.session.query(
        Truck.truck_code,
        func.count(CollectionHistory.id),
        func.sum(CollectionHistory.waste_collected_kg),
    ).join(Truck, Truck.id == CollectionHistory.truck_id).filter(
        func.date(CollectionHistory.collection_time) == report_date
    ).group_by(Truck.truck_code).all()

    return success_response({
        'date': report_date.isoformat(),
        'summary': {
            'total_collections': len(collections),
            'total_waste_kg': round(total_waste, 2),
            'unique_bins': total_bins,
            'total_duration_hours': round(total_duration / 3600, 2),
        },
        'by_truck': [{
            'truck_code': r[0],
            'collections': r[1],
            'waste_kg': round(float(r[2]), 2) if r[2] else 0,
        } for r in by_truck],
    })


@report_bp.route('/weekly', methods=['GET'])
@jwt_required()
def weekly_report():
    end_date = date.today()
    start_date = end_date - timedelta(days=7)

    daily_data = db.session.query(
        func.date(CollectionHistory.collection_time).label('day'),
        func.count(CollectionHistory.id).label('count'),
        func.sum(CollectionHistory.waste_collected_kg).label('waste'),
    ).filter(
        func.date(CollectionHistory.collection_time).between(start_date, end_date)
    ).group_by(func.date(CollectionHistory.collection_time)).all()

    return success_response({
        'period': {'start': start_date.isoformat(), 'end': end_date.isoformat()},
        'daily': [{
            'date': str(d.day),
            'collections': d.count,
            'waste_kg': round(float(d.waste), 2) if d.waste else 0,
        } for d in daily_data],
        'total_waste_kg': round(sum(float(d.waste or 0) for d in daily_data), 2),
        'total_collections': sum(d.count for d in daily_data),
    })


@report_bp.route('/monthly', methods=['GET'])
@jwt_required()
def monthly_report():
    month = request.args.get('month', date.today().month, type=int)
    year = request.args.get('year', date.today().year, type=int)

    start_date = date(year, month, 1)
    if month == 12:
        end_date = date(year + 1, 1, 1) - timedelta(days=1)
    else:
        end_date = date(year, month + 1, 1) - timedelta(days=1)

    weekly_data = db.session.query(
        func.week(CollectionHistory.collection_time).label('week'),
        func.count(CollectionHistory.id).label('count'),
        func.sum(CollectionHistory.waste_collected_kg).label('waste'),
    ).filter(
        func.date(CollectionHistory.collection_time).between(start_date, end_date)
    ).group_by(func.week(CollectionHistory.collection_time)).all()

    total_trucks_used = db.session.query(
        func.count(func.distinct(CollectionHistory.truck_id))
    ).filter(
        func.date(CollectionHistory.collection_time).between(start_date, end_date)
    ).scalar()

    return success_response({
        'period': {'month': month, 'year': year, 'start': start_date.isoformat(), 'end': end_date.isoformat()},
        'weekly': [{
            'week': w.week,
            'collections': w.count,
            'waste_kg': round(float(w.waste), 2) if w.waste else 0,
        } for w in weekly_data],
        'total_trucks_used': total_trucks_used or 0,
        'total_waste_kg': round(sum(float(w.waste or 0) for w in weekly_data), 2),
        'total_collections': sum(w.count for w in weekly_data),
    })
