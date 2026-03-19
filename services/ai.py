def analyze_event(event_type):
    if event_type == "intrusion":
        return {"level": "critical", "confidence": 0.95}
    elif event_type == "fire":
        return {"level": "critical", "confidence": 0.98}
    elif event_type == "gas":
        return {"level": "high", "confidence": 0.9}
    elif event_type == "motion":
        return {"level": "low", "confidence": 0.6}
    return {"level": "low", "confidence": 0.5}