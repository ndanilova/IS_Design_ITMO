from datetime import datetime

from extensions import db

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String, unique=True)
    password_hash = db.Column(db.String)
    is_active = db.Column(db.Boolean, default=True)


class Device(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String)
    type = db.Column(db.String)
    status = db.Column(db.String, default="active")
    location = db.Column(db.String)


class Event(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    device_id = db.Column(db.Integer)
    type = db.Column(db.String)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)
    severity = db.Column(db.String)
    status = db.Column(db.String, default="new")


class ThreatAnalysis(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    event_id = db.Column(db.Integer)
    threat_level = db.Column(db.String)
    confidence = db.Column(db.Float)


class Action(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    event_id = db.Column(db.Integer)
    action_type = db.Column(db.String)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)


class Notification(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer)
    event_id = db.Column(db.Integer)
    message = db.Column(db.String)
    status = db.Column(db.String, default="sent")
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)