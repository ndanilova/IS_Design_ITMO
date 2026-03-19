from flask import Blueprint, request, jsonify
from models import Device
from extensions import db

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

    return jsonify({
        "id": device.id,
        "name": device.name,
        "type": device.type,
        "status": device.status,
        "location": device.location,
    }), 201


@devices_bp.route("/<int:device_id>", methods=["PATCH"])
def update_device(device_id: int):
    data = request.json or {}
    device = Device.query.get_or_404(device_id)

    # allow updating status (and optionally other fields)
    for field in ("name", "type", "status", "location"):
        if field in data and data[field] is not None:
            setattr(device, field, data[field])

    db.session.commit()
    return jsonify({
        "id": device.id,
        "name": device.name,
        "type": device.type,
        "status": device.status,
        "location": device.location,
    })