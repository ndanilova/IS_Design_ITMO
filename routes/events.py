from flask import Blueprint, request, jsonify
from models import Event, ThreatAnalysis, Action, Notification, Device
from extensions import db
from services.ai import analyze_event
from services.decision import decide_actions
from system_state import SYSTEM_STATE
from realtime import publish

events_bp = Blueprint("events", __name__)


@events_bp.route("", methods=["GET"])
def list_events():
    events = Event.query.order_by(Event.timestamp.desc()).all()

    threat_by_event_id = {
        t.event_id: t
        for t in ThreatAnalysis.query.filter(ThreatAnalysis.event_id.in_([e.id for e in events])).all()
    } if events else {}

    devices_by_id = {
        d.id: d
        for d in Device.query.filter(Device.id.in_([e.device_id for e in events if e.device_id is not None])).all()
    } if events else {}

    payload = []
    for e in events:
        t = threat_by_event_id.get(e.id)
        d = devices_by_id.get(e.device_id)
        payload.append({
            "id": e.id,
            "device_id": e.device_id,
            "device": None if not d else {
                "id": d.id,
                "name": d.name,
                "type": d.type,
                "location": d.location,
                "status": d.status,
            },
            "type": e.type,
            "timestamp": e.timestamp.isoformat() if e.timestamp else None,
            "severity": e.severity,
            "threat_level": None if not t else t.threat_level,
            "confidence": None if not t else t.confidence,
        })

    return jsonify(payload)


@events_bp.route("", methods=["POST"])
def create_event():
    data = request.json

    if not SYSTEM_STATE.get("enabled", True):
        return jsonify({"error": "System is disabled"}), 409

    event = Event(
        device_id=data["device_id"],
        type=data["type"]
    )
    db.session.add(event)
    db.session.commit()

    # AI анализ
    result = analyze_event(event.type)
    event.severity = result["level"]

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
            db.session.flush()
            publish("notification", {
                "id": notification.id,
                "message": notification.message,
                "status": notification.status,
                "event_id": notification.event_id,
                "timestamp": notification.timestamp.isoformat() if notification.timestamp else None,
            })

    db.session.commit()

    return jsonify({"message": "Event processed", "event_id": event.id}), 201


@events_bp.route("", methods=["DELETE"])
def clear_events():
    # also clear related rows to keep DB tidy (no FK constraints defined)
    event_ids = [e.id for e in Event.query.all()]
    if event_ids:
        ThreatAnalysis.query.filter(ThreatAnalysis.event_id.in_(event_ids)).delete(synchronize_session=False)
        Action.query.filter(Action.event_id.in_(event_ids)).delete(synchronize_session=False)
        Notification.query.filter(Notification.event_id.in_(event_ids)).delete(synchronize_session=False)
    Event.query.delete()
    db.session.commit()
    return jsonify({"message": "Events cleared"})