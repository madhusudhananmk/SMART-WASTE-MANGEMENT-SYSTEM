from datetime import datetime
from app import db


class WasteBin(db.Model):
    __tablename__ = 'waste_bins'

    id = db.Column(db.Integer, primary_key=True)
    bin_code = db.Column(db.String(20), unique=True, nullable=False)
    latitude = db.Column(db.Numeric(10, 8), nullable=False)
    longitude = db.Column(db.Numeric(11, 8), nullable=False)
    address = db.Column(db.String(255))
    zone = db.Column(db.String(100))
    capacity_kg = db.Column(db.Numeric(8, 2), default=100.00)
    current_fill_level = db.Column(db.Numeric(5, 2), default=0.00)
    bin_type = db.Column(db.Enum('general', 'recyclable', 'organic', 'hazardous'), default='general')
    status = db.Column(db.Enum('active', 'inactive', 'maintenance', 'overflowing'), default='active')
    last_collected = db.Column(db.DateTime)
    installed_date = db.Column(db.Date)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    sensor_readings = db.relationship('SensorReading', backref='bin', lazy='dynamic')
    predictions = db.relationship('WastePrediction', backref='bin', lazy='dynamic')

    def to_dict(self):
        return {
            'id': self.id,
            'bin_code': self.bin_code,
            'latitude': float(self.latitude),
            'longitude': float(self.longitude),
            'address': self.address,
            'zone': self.zone,
            'capacity_kg': float(self.capacity_kg),
            'current_fill_level': float(self.current_fill_level),
            'bin_type': self.bin_type,
            'status': self.status,
            'last_collected': self.last_collected.isoformat() if self.last_collected else None,
            'installed_date': self.installed_date.isoformat() if self.installed_date else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }
