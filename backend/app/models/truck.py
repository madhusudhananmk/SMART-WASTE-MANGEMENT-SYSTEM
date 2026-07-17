from datetime import datetime
from app import db


class Truck(db.Model):
    __tablename__ = 'trucks'

    id = db.Column(db.Integer, primary_key=True)
    truck_code = db.Column(db.String(20), unique=True, nullable=False)
    plate_number = db.Column(db.String(20), unique=True, nullable=False)
    model = db.Column(db.String(100))
    capacity_kg = db.Column(db.Numeric(10, 2), default=5000.00)
    current_load_kg = db.Column(db.Numeric(10, 2), default=0.00)
    fuel_capacity_liters = db.Column(db.Numeric(8, 2), default=100.00)
    current_fuel_liters = db.Column(db.Numeric(8, 2), default=100.00)
    fuel_type = db.Column(db.Enum('diesel', 'electric', 'cng'), default='diesel')
    status = db.Column(db.Enum('available', 'on_route', 'maintenance', 'offline'), default='available')
    latitude = db.Column(db.Numeric(10, 8))
    longitude = db.Column(db.Numeric(11, 8))
    last_maintenance = db.Column(db.Date)
    next_maintenance = db.Column(db.Date)
    total_distance_km = db.Column(db.Numeric(12, 2), default=0.00)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    driver = db.relationship('Driver', backref='truck', uselist=False)
    routes = db.relationship('Route', backref='truck', lazy='dynamic')

    @property
    def fuel_percentage(self):
        if self.fuel_capacity_liters and self.fuel_capacity_liters > 0:
            return round(float(self.current_fuel_liters) / float(self.fuel_capacity_liters) * 100, 1)
        return 0

    @property
    def load_percentage(self):
        if self.capacity_kg and self.capacity_kg > 0:
            return round(float(self.current_load_kg) / float(self.capacity_kg) * 100, 1)
        return 0

    def to_dict(self):
        return {
            'id': self.id,
            'truck_code': self.truck_code,
            'plate_number': self.plate_number,
            'model': self.model,
            'capacity_kg': float(self.capacity_kg),
            'current_load_kg': float(self.current_load_kg),
            'fuel_capacity_liters': float(self.fuel_capacity_liters),
            'current_fuel_liters': float(self.current_fuel_liters),
            'fuel_type': self.fuel_type,
            'status': self.status,
            'latitude': float(self.latitude) if self.latitude else None,
            'longitude': float(self.longitude) if self.longitude else None,
            'fuel_percentage': self.fuel_percentage,
            'load_percentage': self.load_percentage,
            'last_maintenance': self.last_maintenance.isoformat() if self.last_maintenance else None,
            'next_maintenance': self.next_maintenance.isoformat() if self.next_maintenance else None,
            'total_distance_km': float(self.total_distance_km),
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }
