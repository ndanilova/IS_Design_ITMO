from flask import Blueprint, request, jsonify
from models import Device
from app import db

devices_bp = Blueprint("devices", __name__)

@devices_bp.route("", methods=["GET"])
def get_devices():
    devices = Device.query.all()
    return jsonify([{
        "id": d.id,
        "name": d.name,
        "type": d.type,
        "status": d.status,
        "location": d.location
    } for d in devices])


@devices_bp.route("", methods=["POST"])
def add_device():
    data = request.json

    device = Device(**data)
    db.session.add(device)
    db.session.commit()

    return jsonify({"message": "Device added"})