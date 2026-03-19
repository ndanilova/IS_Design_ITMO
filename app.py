from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS

db = SQLAlchemy()

def create_app():
    app = Flask(__name__)
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///safehome.db'
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

    db.init_app(app)
    CORS(app)

    from routes.auth import auth_bp
    from routes.devices import devices_bp
    from routes.events import events_bp
    from routes.notifications import notifications_bp
    from routes.system import system_bp

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(devices_bp, url_prefix="/api/devices")
    app.register_blueprint(events_bp, url_prefix="/api/events")
    app.register_blueprint(notifications_bp, url_prefix="/api/notifications")
    app.register_blueprint(system_bp, url_prefix="/api/system")

    with app.app_context():
        db.create_all()

    return app


if __name__ == "__main__":
    app = create_app()
    app.run(debug=True)