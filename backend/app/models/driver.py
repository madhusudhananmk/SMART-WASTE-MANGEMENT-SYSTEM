from datetime import datetime
from app import db


class Driver(db.Model):
    __tablename__ = 'drivers'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), unique=True, nullable=False)
    employee_id = db.Column(db.String(20), unique=True, nullable=False)
    license_number = db.Column(db.String(50))
    license_expiry = db.Column(db.Date)
    assigned_truck_id = db.Column(db.Integer, db.ForeignKey('trucks.id'))
    shift_start = db.Column(db.Time, default=datetime.strptime('06:00:00', '%H:%M:%S').time())
    shift_end = db.Column(db.Time, default=datetime.strptime('14:00:00', '%H:%M:%S').time())
    status = db.Column(db.Enum('active', 'on_duty', 'off_duty', 'on_leave'), default='active')
    total_trips = db.Column(db.Integer, default=0)
    total_distance_km = db.Column(db.Numeric(12, 2), default=0.00)
    rating = db.Column(db.Numeric(3, 2), default=5.00)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        user_data = self.user.to_dict() if self.user else {}
        return {
            **user_data,
            'driver_id': self.id,
            'employee_id': self.employee_id,
            'license_number': self.license_number,
            'license_expiry': self.license_expiry.isoformat() if self.license_expiry else None,
            'assigned_truck_id': self.assigned_truck_id,
            'shift_start': str(self.shift_start) if self.shift_start else None,
            'shift_end': str(self.shift_end) if self.shift_end else None,
            'status': self.status,
            'total_trips': self.total_trips,
            'total_distance_km': float(self.total_distance_km),
            'rating': float(self.rating),
        }
