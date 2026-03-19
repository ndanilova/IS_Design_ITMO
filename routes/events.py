from flask import Blueprint, request, jsonify
from models import Event, ThreatAnalysis, Action, Notification
from app import db
from services.ai import analyze_event
from services.decision import decide_actions

events_bp = Blueprint("events", __name__)

@events_bp.route("", methods=["POST"])
def create_event():
    data = request.json

    event = Event(
        device_id=data["device_id"],
        type=data["type"]
    )
    db.session.add(event)
    db.session.commit()

    # AI анализ
    result = analyze_event(event.type)

    threat = ThreatAnalysis(
        event_id=event.id,
        threat_level=result["level"],
        confidence=result["confidence"]
    )
    db.session.add(threat)

    # Решения
    actions = decide_actions(result["level"])

    for act in actions:
        action = Action(event_id=event.id, action_type=act)
        db.session.add(action)

        if act == "notify":
            notification = Notification(
                user_id=1,
                event_id=event.id,
                message=f"Threat detected: {result['level']}"
            )
            db.session.add(notification)

    db.session.commit()

    return jsonify({"message": "Event processed"})