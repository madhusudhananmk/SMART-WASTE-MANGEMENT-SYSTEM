from datetime import datetime
from app import db


class WastePrediction(db.Model):
    __tablename__ = 'waste_predictions'

    id = db.Column(db.Integer, primary_key=True)
    bin_id = db.Column(db.Integer, db.ForeignKey('waste_bins.id'), nullable=False)
    predicted_fill_level = db.Column(db.Numeric(5, 2))
    predicted_collection_date = db.Column(db.Date)
    confidence_score = db.Column(db.Numeric(5, 4))
    model_version = db.Column(db.String(20))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'bin_id': self.bin_id,
            'predicted_fill_level': float(self.predicted_fill_level) if self.predicted_fill_level else None,
            'predicted_collection_date': self.predicted_collection_date.isoformat() if self.predicted_collection_date else None,
            'confidence_score': float(self.confidence_score) if self.confidence_score else None,
            'model_version': self.model_version,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }
