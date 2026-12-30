# Experiment 7 – Screenshot Checklist

Capture and save these actual screenshots in this folder after running the CarePulse WebSocket backend and frontend (`EXP 7/realtime`):

1. `01-websocket-server-started.png` — Terminal showing `CarePulse EXP 7 backend + WebSockets running on http://localhost:5000` and `[Socket.IO] Client connected` logs.
2. `02-realtime-vitals-stream.png` — React Live Telemetry Monitor (`/live-monitor`) showing `Live Connected` status, streaming vital cards, Recharts live graph, and WebSocket event log.
3. `03-devtools-ws-frames.png` — Chrome DevTools **Network → WS** tab inspecting live `socket.io/?EIO=4&transport=websocket` frames (`vitals:update`, `alert:new`).
