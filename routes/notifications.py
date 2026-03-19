from flask import Blueprint, jsonify
from models import Notification

notifications_bp = Blueprint("notifications", __name__)

@notifications_bp.route("", methods=["GET"])
def get_notifications():
    notifications = Notification.query.all()

    return jsonify([{
        "id": n.id,
        "message": n.message,
        "status": n.status
    } for n in notifications])