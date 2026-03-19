from flask import Blueprint, request, jsonify
from system_state import SYSTEM_STATE

system_bp = Blueprint("system", __name__)

@system_bp.route("/status", methods=["GET"])
def status():
    return jsonify(SYSTEM_STATE)

@system_bp.route("/toggle", methods=["POST"])
def toggle():
    data = request.json
    SYSTEM_STATE["enabled"] = data["enabled"]
    return jsonify(SYSTEM_STATE)