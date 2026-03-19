from flask import Blueprint, jsonify, request
from models import Notification
from extensions import db
from realtime import sse_stream

notifications_bp = Blueprint("notifications", __name__)


@notifications_bp.route("/stream", methods=["GET"])
def stream():
    return sse_stream()


@notifications_bp.route("", methods=["GET"])
def get_notifications():
    notifications = Notification.query.order_by(Notification.timestamp.desc()).all()

    return jsonify([{
        "id": n.id,
        "message": n.message,
        "status": n.status,
        "event_id": n.event_id,
        "timestamp": n.timestamp.isoformat() if n.timestamp else None,
    } for n in notifications])


@notifications_bp.route("/<int:notification_id>", methods=["PATCH"])
def mark_read(notification_id: int):
    data = request.json or {}
    n = Notification.query.get_or_404(notification_id)
    if data.get("status") == "read" or data.get("read") is True:
        n.status = "read"
    db.session.commit()
    return jsonify({
        "id": n.id,
        "message": n.message,
        "status": n.status,
        "event_id": n.event_id,
        "timestamp": n.timestamp.isoformat() if n.timestamp else None,
    })


@notifications_bp.route("", methods=["DELETE"])
def clear_notifications():
    Notification.query.delete()
    db.session.commit()
    return jsonify({"message": "Notifications cleared"})