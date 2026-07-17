import os
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_migrate import Migrate
from flask_socketio import SocketIO
import logging
from logging.handlers import RotatingFileHandler

db = SQLAlchemy()
jwt = JWTManager()
migrate = Migrate()
socketio = SocketIO()


def create_app(config_name=None):
    if config_name is None:
        config_name = os.getenv('FLASK_ENV', 'development')

    app = Flask(__name__)

    from config import config_by_name
    app.config.from_object(config_by_name[config_name])

    db.init_app(app)
    jwt.init_app(app)
    migrate.init_app(app, db)
    CORS(app, resources={r"/api/*": {"origins": app.config['CORS_ORIGINS']}})
    socketio.init_app(app, cors_allowed_origins="*", async_mode='eventlet')

    _setup_logging(app)
    _register_blueprints(app)
    _register_error_handlers(app)

    with app.app_context():
        from app.models import user, waste_bin, truck, driver, route
        from app.models import collection, notification, prediction
        db.create_all()

    return app


def _setup_logging(app):
    if not os.path.exists('logs'):
        os.mkdir('logs')

    handler = RotatingFileHandler(
        'logs/smart_waste.log', maxBytes=10_000_000, backupCount=10
    )
    handler.setFormatter(logging.Formatter(
        '[%(asctime)s] %(levelname)s in %(module)s: %(message)s'
    ))
    handler.setLevel(getattr(logging, app.config.get('LOG_LEVEL', 'INFO')))
    app.logger.addHandler(handler)
    app.logger.setLevel(logging.INFO)
    app.logger.info('Smart Waste System startup')


def _register_blueprints(app):
    from app.controllers.auth_controller import auth_bp
    from app.controllers.dashboard_controller import dashboard_bp
    from app.controllers.bin_controller import bin_bp
    from app.controllers.truck_controller import truck_bp
    from app.controllers.driver_controller import driver_bp
    from app.controllers.route_controller import route_bp
    from app.controllers.prediction_controller import prediction_bp
    from app.controllers.notification_controller import notification_bp
    from app.controllers.report_controller import report_bp
    from app.controllers.map_controller import map_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(dashboard_bp, url_prefix='/api/dashboard')
    app.register_blueprint(bin_bp, url_prefix='/api/bins')
    app.register_blueprint(truck_bp, url_prefix='/api/trucks')
    app.register_blueprint(driver_bp, url_prefix='/api/drivers')
    app.register_blueprint(route_bp, url_prefix='/api/routes')
    app.register_blueprint(prediction_bp, url_prefix='/api/predictions')
    app.register_blueprint(notification_bp, url_prefix='/api/notifications')
    app.register_blueprint(report_bp, url_prefix='/api/reports')
    app.register_blueprint(map_bp, url_prefix='/api/map')


def _register_error_handlers(app):
    @app.errorhandler(400)
    def bad_request(e):
        return {'error': 'Bad request', 'message': str(e)}, 400

    @app.errorhandler(401)
    def unauthorized(e):
        return {'error': 'Unauthorized', 'message': 'Authentication required'}, 401

    @app.errorhandler(403)
    def forbidden(e):
        return {'error': 'Forbidden', 'message': 'Insufficient permissions'}, 403

    @app.errorhandler(404)
    def not_found(e):
        return {'error': 'Not found', 'message': 'Resource not found'}, 404

    @app.errorhandler(500)
    def internal_error(e):
        app.logger.error(f'Server error: {e}')
        return {'error': 'Internal server error', 'message': 'An unexpected error occurred'}, 500
