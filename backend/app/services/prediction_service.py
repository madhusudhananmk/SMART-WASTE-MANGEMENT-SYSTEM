from datetime import datetime, timedelta, date
import numpy as np
from app import db
from app.models.waste_bin import WasteBin
from app.models.collection import CollectionHistory, SensorReading
from app.models.prediction import WastePrediction
from config import Config


class PredictionService:
    """AI-based waste fill level prediction using linear regression on historical data."""

    @staticmethod
    def generate_prediction(bin_id):
        bin_obj = WasteBin.query.get(bin_id)
        if not bin_obj:
            return None

        readings = SensorReading.query.filter_by(bin_id=bin_id)\
            .order_by(SensorReading.reading_time.asc()).all()

        if len(readings) < 3:
            return PredictionService._fallback_prediction(bin_obj)

        levels = [float(r.fill_level) for r in readings]
        times = [(r.reading_time - readings[0].reading_time).total_seconds() for r in readings]

        X = np.array(times).reshape(-1, 1)
        y = np.array(levels)

        X_mean = np.mean(X)
        y_mean = np.mean(y)
        ss_xy = np.sum((X - X_mean) * (y - y_mean))
        ss_xx = np.sum((X - X_mean) ** 2)

        if ss_xx == 0:
            slope = 0
        else:
            slope = float(ss_xy / ss_xx)
        intercept = y_mean - slope * X_mean

        y_pred = slope * X + intercept
        ss_res = np.sum((y - y_pred) ** 2)
        ss_tot = np.sum((y - y_mean) ** 2)
        r_squared = 1 - (ss_res / ss_tot) if ss_tot != 0 else 0

        hours_to_full = (100 - float(levels[-1])) / (slope * 3600) if slope > 0 else None

        predicted_fill = min(100.0, float(levels[-1]) + slope * 86400)
        predicted_date = date.today()
        if hours_to_full and hours_to_full > 0:
            predicted_date = date.today() + timedelta(hours=max(1, hours_to_full))

        confidence = max(0.0, min(1.0, r_squared))
        if len(readings) < 10:
            confidence *= 0.8

        prediction = WastePrediction(
            bin_id=bin_id,
            predicted_fill_level=round(predicted_fill, 2),
            predicted_collection_date=predicted_date,
            confidence_score=round(confidence, 4),
            model_version=Config.AI_MODEL_VERSION,
        )
        db.session.add(prediction)
        db.session.commit()

        return prediction

    @staticmethod
    def _fallback_prediction(bin_obj):
        current = float(bin_obj.current_fill_level)
        avg_daily_fill = 15.0
        days_to_full = (100 - current) / avg_daily_fill if avg_daily_fill > 0 else 30
        predicted_date = date.today() + timedelta(days=int(days_to_full))

        prediction = WastePrediction(
            bin_id=bin_obj.id,
            predicted_fill_level=min(100.0, current + avg_daily_fill),
            predicted_collection_date=predicted_date,
            confidence_score=0.4000,
            model_version=Config.AI_MODEL_VERSION,
        )
        db.session.add(prediction)
        db.session.commit()
        return prediction

    @staticmethod
    def predict_all_bins():
        bins = WasteBin.query.filter_by(status='active').all()
        predictions = []
        for b in bins:
            pred = PredictionService.generate_prediction(b.id)
            if pred:
                predictions.append(pred)
        return predictions

    @staticmethod
    def get_overflow_risk_bins(days=3):
        today = date.today()
        threshold_date = today + timedelta(days=days)
        at_risk = WastePrediction.query.filter(
            WastePrediction.predicted_collection_date <= threshold_date,
            WastePrediction.predicted_fill_level >= 85.0,
        ).all()
        return at_risk
