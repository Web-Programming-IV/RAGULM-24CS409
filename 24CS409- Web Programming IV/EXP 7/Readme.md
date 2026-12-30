# EXPERIMENT 07

## Title
Real-Time Web Application using WebSockets – CarePulse Live Patient Telemetry & Alert Streaming

## Aim
To implement bidirectional real-time communication between the CarePulse Express server and React frontend using WebSockets (`Socket.IO`) so vital sign updates and abnormal threshold alerts broadcast instantaneously without manual page reloads.

## Algorithm
1. **Attach Socket.IO to HTTP Server (`backend/server.js` & `socket/telemetrySocket.js`):** Create a Node `http.createServer(app)` instance and initialize `new Server(httpServer, { cors: ... })`.
2. **Manage Rooms & Presence:** On client `connection`, emit `telemetry:connected` and updated `telemetry:clients` count; allow clients to subscribe to `role:<role>` and `patient:<patientId>` rooms.
3. **Broadcast Clinical Events (`controllers/monitoringController.js`):**
   - When `POST /api/monitoring/readings` saves a `HealthReading`, immediately call `emitVitalsUpdate(...)` to push `vitals:update` to connected clients.
   - When threshold breaches create `Alert` records, immediately call `emitNewAlerts(...)` to push `alert:new`.
   - When an alert is acknowledged, emit `alert:acknowledged`.
4. **Configure Vite WebSocket Proxy (`frontend/vite.config.js`):** Proxy `/socket.io` with `ws: true` to `http://localhost:5000`.
5. **Create React WebSocket Hook (`hooks/useRealtimeTelemetry.js`):** Connect `socket.io-client`, listen for `vitals:update` and `alert:new`, update live telemetry cards/charts, and support emitting `telemetry:simulate` pulses for demonstration.

## Software Required
- Node.js (v18+ / v26.13.1) & npm
- MongoDB (Atlas or Community Server)
- Visual Studio Code
- Modern Web Browser (Chrome / Edge with DevTools Network → WS tab)

## Technologies Used
- `socket.io` (`^4.8.1`) — Backend WebSocket & fallback engine
- `socket.io-client` (`^4.8.1`) — React WebSocket client
- Node.js `http`, Express.js, Mongoose
- React Hooks (`useState`, `useEffect`, `useCallback`, `useMemo`) & Recharts

## Important Source Code Files
- `EXP 7/realtime/backend/socket/telemetrySocket.js` — Socket.IO server setup, rooms, simulator, and `emitVitalsUpdate` / `emitNewAlerts`
- `EXP 7/realtime/backend/server.js` — HTTP + Express + Socket.IO server initialization
- `EXP 7/realtime/backend/controllers/monitoringController.js` — Emits real-time WebSocket events on vital entry & alert generation
- `EXP 7/realtime/backend/tests/socket.test.js` — Socket helper unit test
- `EXP 7/realtime/frontend/src/services/socket.js` — `socket.io-client` instance
- `EXP 7/realtime/frontend/src/hooks/useRealtimeTelemetry.js` — Custom hook managing live WebSocket listeners & event log
- `EXP 7/realtime/frontend/src/components/LiveTelemetryBanner.jsx` — Connection indicator & live pulse trigger
- `EXP 7/realtime/frontend/src/pages/LiveTelemetryMonitor.jsx` — Real-time vital cards, streaming line chart, and WebSocket event feed

## Program
All complete real-time WebSocket backend and frontend source files are organized inside `EXP 7/realtime/`.

## Installation & Execution Commands

### Terminal 1 – Backend (`http://localhost:5000` + Socket.IO)
```cmd
cd "EXP 7/realtime/backend"
copy .env.example .env
npm install
npm test
npm run dev
```

### Terminal 2 – Frontend (`http://localhost:5173`)
```cmd
cd "EXP 7/realtime/frontend"
npm install
npm run dev
```

## Testing Instructions
1. Open `http://localhost:5173/live-monitor` in two separate browser tabs.
2. Verify both tabs show **Live Connected** and `2 Active Client(s)`.
3. Click **Emit Live Pulse** in Tab 1 and verify Tab 2 updates its vital cards, chart, and event log instantaneously without refreshing.
4. Open Chrome DevTools → **Network → WS** and inspect the active WebSocket frames.

## Output
- Automated tests (`npm test` in `EXP 7/realtime/backend`) pass, and WebSocket events stream instantaneously across connected clients.
- Actual screenshots checklist is in `EXP 7/screenshots/SCREENSHOT_CHECKLIST.md`.

## Result
Real-time bidirectional WebSocket communication using Socket.IO was successfully integrated into CarePulse for instant vital sign streaming and clinical alert broadcasting.

## Date of Submission
DD/MM/YYYY
