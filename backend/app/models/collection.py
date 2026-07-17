from datetime import datetime
from app import db


class CollectionHistory(db.Model):
    __tablename__ = 'collection_history'

    id = db.Column(db.Integer, primary_key=True)
    bin_id = db.Column(db.Integer, db.ForeignKey('waste_bins.id'), nullable=False)
    truck_id = db.Column(db.Integer, db.ForeignKey('trucks.id'), nullable=False)
    driver_id = db.Column(db.Integer, db.ForeignKey('drivers.id'))
    route_id = db.Column(db.Integer, db.ForeignKey('routes.id'))
    waste_collected_kg = db.Column(db.Numeric(8, 2), nullable=False)
    bin_fill_before = db.Column(db.Numeric(5, 2))
    bin_fill_after = db.Column(db.Numeric(5, 2))
    collection_time = db.Column(db.DateTime, default=datetime.utcnow)
    duration_seconds = db.Column(db.Integer)
    latitude = db.Column(db.Numeric(10, 8))
    longitude = db.Column(db.Numeric(11, 8))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    bin = db.relationship('WasteBin', backref='collections')
    truck = db.relationship('Truck', backref='collections')

    def to_dict(self):
        return {
            'id': self.id,
            'bin_id': self.bin_id,
            'truck_id': self.truck_id,
            'driver_id': self.driver_id,
            'route_id': self.route_id,
            'waste_collected_kg': float(self.waste_collected_kg),
            'bin_fill_before': float(self.bin_fill_before) if self.bin_fill_before else None,
            'bin_fill_after': float(self.bin_fill_after) if self.bin_fill_after else None,
            'collection_time': self.collection_time.isoformat() if self.collection_time else None,
            'duration_seconds': self.duration_seconds,
            'latitude': float(self.latitude) if self.latitude else None,
            'longitude': float(self.longitude) if self.longitude else None,
        }


class SensorReading(db.Model):
    __tablename__ = 'sensor_readings'

    id = db.Column(db.Integer, primary_key=True)
    bin_id = db.Column(db.Integer, db.ForeignKey('waste_bins.id'), nullable=False)
    fill_level = db.Column(db.Numeric(5, 2))
    temperature = db.Column(db.Numeric(5, 2))
    weight_kg = db.Column(db.Numeric(8, 2))
    battery_level = db.Column(db.Numeric(5, 2))
    reading_time = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'bin_id': self.bin_id,
            'fill_level': float(self.fill_level) if self.fill_level else None,
            'temperature': float(self.temperature) if self.temperature else None,
            'weight_kg': float(self.weight_kg) if self.weight_kg else None,
            'battery_level': float(self.battery_level) if self.battery_level else None,
            'reading_time': self.reading_time.isoformat() if self.reading_time else None,
        }
