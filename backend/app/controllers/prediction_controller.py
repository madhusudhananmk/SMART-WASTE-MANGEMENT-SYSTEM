from flask import Blueprint, request
from flask_jwt_extended import jwt_required
from app import db
from app.models.prediction import WastePrediction
from app.services.prediction_service import PredictionService
from app.utils.helpers import success_response, error_response, role_required

prediction_bp = Blueprint('predictions', __name__)


@prediction_bp.route('/bin/<int:bin_id>', methods=['GET'])
@jwt_required()
def get_prediction(bin_id):
    predictions = WastePrediction.query.filter_by(bin_id=bin_id)\
        .order_by(WastePrediction.created_at.desc()).limit(10).all()
    return success_response([p.to_dict() for p in predictions])


@prediction_bp.route('/bin/<int:bin_id>/generate', methods=['POST'])
@role_required('admin', 'supervisor')
def generate_prediction(bin_id):
    prediction = PredictionService.generate_prediction(bin_id)
    if not prediction:
        return error_response('Could not generate prediction')
    return success_response(prediction.to_dict(), 'Prediction generated')


@prediction_bp.route('/generate-all', methods=['POST'])
@role_required('admin')
def generate_all_predictions():
    predictions = PredictionService.predict_all_bins()
    return success_response(
        [p.to_dict() for p in predictions],
        f'{len(predictions)} predictions generated'
    )


@prediction_bp.route('/at-risk', methods=['GET'])
@jwt_required()
def at_risk_bins():
    days = request.args.get('days', 3, type=int)
    predictions = PredictionService.get_overflow_risk_bins(days)
    return success_response([p.to_dict() for p in predictions])
