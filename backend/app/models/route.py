from datetime import datetime
from app import db


class Route(db.Model):
    __tablename__ = 'routes'

    id = db.Column(db.Integer, primary_key=True)
    route_code = db.Column(db.String(20), unique=True, nullable=False)
    route_name = db.Column(db.String(150), nullable=False)
    zone = db.Column(db.String(100))
    assigned_truck_id = db.Column(db.Integer, db.ForeignKey('trucks.id'))
    assigned_driver_id = db.Column(db.Integer, db.ForeignKey('drivers.id'))
    planned_distance_km = db.Column(db.Numeric(10, 2))
    estimated_duration_min = db.Column(db.Integer)
    actual_distance_km = db.Column(db.Numeric(10, 2))
    actual_duration_min = db.Column(db.Integer)
    scheduled_date = db.Column(db.Date)
    scheduled_start = db.Column(db.Time)
    status = db.Column(db.Enum('planned', 'in_progress', 'completed', 'cancelled'), default='planned')
    optimization_score = db.Column(db.Numeric(5, 2))
    fuel_estimate_liters = db.Column(db.Numeric(8, 2))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    route_bins = db.relationship('RouteBin', backref='route', lazy='dynamic', cascade='all, delete-orphan')

    def to_dict(self):
        return {
            'id': self.id,
            'route_code': self.route_code,
            'route_name': self.route_name,
            'zone': self.zone,
            'assigned_truck_id': self.assigned_truck_id,
            'assigned_driver_id': self.assigned_driver_id,
            'planned_distance_km': float(self.planned_distance_km) if self.planned_distance_km else None,
            'estimated_duration_min': self.estimated_duration_min,
            'actual_distance_km': float(self.actual_distance_km) if self.actual_distance_km else None,
            'actual_duration_min': self.actual_duration_min,
            'scheduled_date': self.scheduled_date.isoformat() if self.scheduled_date else None,
            'scheduled_start': str(self.scheduled_start) if self.scheduled_start else None,
            'status': self.status,
            'optimization_score': float(self.optimization_score) if self.optimization_score else None,
            'fuel_estimate_liters': float(self.fuel_estimate_liters) if self.fuel_estimate_liters else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }


class RouteBin(db.Model):
    __tablename__ = 'route_bins'

    id = db.Column(db.Integer, primary_key=True)
    route_id = db.Column(db.Integer, db.ForeignKey('routes.id'), nullable=False)
    bin_id = db.Column(db.Integer, db.ForeignKey('waste_bins.id'), nullable=False)
    sequence_order = db.Column(db.Integer, nullable=False)
    estimated_arrival = db.Column(db.Time)
    actual_arrival = db.Column(db.Time)
    collection_status = db.Column(db.Enum('pending', 'collected', 'skipped'), default='pending')
    waste_collected_kg = db.Column(db.Numeric(8, 2), default=0.00)

    bin = db.relationship('WasteBin', backref='route_assignments')

    def to_dict(self):
        return {
            'id': self.id,
            'route_id': self.route_id,
            'bin_id': self.bin_id,
            'bin_code': self.bin.bin_code if self.bin else None,
            'sequence_order': self.sequence_order,
            'estimated_arrival': str(self.estimated_arrival) if self.estimated_arrival else None,
            'actual_arrival': str(self.actual_arrival) if self.actual_arrival else None,
            'collection_status': self.collection_status,
            'waste_collected_kg': float(self.waste_collected_kg),
        }
