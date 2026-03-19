import json
import queue
from typing import Any, Dict, List

from flask import Response, stream_with_context, request

_subscribers: List["queue.Queue[str]"] = []


def publish(event: str, data: Dict[str, Any]) -> None:
    payload = json.dumps({"event": event, "data": data}, ensure_ascii=False)
    for q in list(_subscribers):
        try:
            q.put_nowait(payload)
        except Exception:
            # best-effort; drop if subscriber is unhealthy
            pass


def sse_stream() -> Response:
    q: "queue.Queue[str]" = queue.Queue(maxsize=200)
    _subscribers.append(q)

    @stream_with_context
    def generate():
        try:
            # initial hello (helps frontend consider connection "ready")
            yield "event: ready\ndata: {}\n\n"

            while True:
                try:
                    msg = q.get(timeout=15)
                    yield f"data: {msg}\n\n"
                except queue.Empty:
                    # keep-alive ping
                    yield "event: ping\ndata: {}\n\n"
        finally:
            if q in _subscribers:
                _subscribers.remove(q)

    headers = {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        "X-Accel-Buffering": "no",
    }
    # Optional: allow CORS for the event stream too
    origin = request.headers.get("Origin")
    if origin:
        headers["Access-Control-Allow-Origin"] = origin
    else:
        headers["Access-Control-Allow-Origin"] = "*"

    return Response(generate(), headers=headers)

