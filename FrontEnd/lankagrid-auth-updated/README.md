# LankaGrid – Authentication UI

Plain HTML, CSS and vanilla JavaScript. No framework or build step is required.

## Run it

Serve this folder over HTTP; ES modules do not load from file://. Use VS Code Live Server (normally http://127.0.0.1:5500). Login and registration use FastAPI at http://127.0.0.1:8000; Reports and the non-profile Settings tabs do not need the backend.

## GUI-only operations pages

Open `notifications.html`, `workbench.html`, `reports.html` or `settings.html` directly in a browser, or serve this folder with Live Server. Reports and the Notifications, Grid Thresholds, and Display settings use mock/local data and do not require login or a running backend. Settings → Profile uses Firebase Authentication and the Firestore `users/{uid}` document when signed in.

The current registration flow creates a Firebase Auth identity and a FastAPI/PostgreSQL profile; it does not create a Firestore user document. Settings → Profile reports a missing document rather than creating one or assigning a role. The Firestore profile schema defined in `firestore.rules` is `name`, `email`, `role`, and `createdAt`; organisation is not part of that schema.

## Authentication and profiles

- Firebase Authentication handles email/password and Google identity.
- The browser sends the Firebase ID token to FastAPI.
- FastAPI verifies the token with the Firebase Admin SDK.
- PostgreSQL is the only source of application profile data.
- Registration and the dashboard use FastAPI/PostgreSQL as the application profile source. The Settings Profile tab separately reads and updates the signed-in user's Firestore document.
- New profiles are assigned the Engineer role by the backend. Users cannot grant themselves the Admin role.
- NIC and employee ID are sent only to the registration endpoint; FastAPI stores salted PBKDF2 hashes. Passwords remain in Firebase Authentication.

The backend API defaults to http://127.0.0.1:8000. To override it, set window.LANKAGRID_API_BASE_URL before the page's module scripts load. The backend CORS_ORIGINS setting must include the frontend origin.

## Structure

index.html             Login page
register.html          Registration page
dashboard.html         Authenticated dashboard
notifications.html     Mock notifications page
workbench.html         Mock engineering workbench
reports.html           Mock reports and CSV downloads
settings.html          Local preferences and Firebase Profile tab
css/                   Shared and page-specific styles
js/                    Shared layout, mock data, and page controllers
assets/                Logo and illustration assets
## Member 1 — Grid Operations (detailed GUI specification)

Run **dashboard-preview.html** with Live Server. This is the read-only, explicitly mock
preview. **dashboard.html** retains the original Firebase guard, authenticated profile
and sign-out behavior. Neither route makes grid-control requests. Other operations
pages remain mock-only; the original auth, settings and Workbench code is untouched.

### Screens and features

- Dashboard: four reference design metrics (load, solar generation, SAIDI, SAIFI);
  eight operational-condition indicators from the detailed brief; interactive 11 kV /
  400 V topology, component inspector, incidents with supporting history, candidate
  recommendations and explicit handoff to the Workbench, reliability trends and
  device health summary.
- Digital Twin: 18 illustrative selectable assets, R/Y/B phase markers, reverse solar
  flow, normally open tie, zoom/reset/pan, status filter and inventory search. Four
  synthetic playback snapshots and corresponding chronological sample event history.
- Analytics: six logical widgets including all nine specified metrics, phase voltage
  profile, feeder loading and three time ranges. CAIDI is derived from SAIDI / SAIFI
  for the same illustrative bucket; zero interruptions or no restoration sample are
  displayed as gaps (not applicable). Feeder bars show the latest snapshot independent
  of historical chart range.
- Device health: sample online/delayed/offline states, reading age, calibration,
  measured vs estimated residuals, missing values, filters and detail panel.

### Shared component contracts

`js/grid-data.js`: synthetic fixture, snapshot adapter, graph edges, incidents, sensor
diagnostics and analytics; all values are read-only. The topology is a small selected
sample, not a calibrated or balanced power-flow case. "Sample measured", "sample
estimated", "sample simulated" and "sample AI-predicted" identify intended data origins,
not actual measurements or model outputs. No telemetry is fetched.

`js/grid-components.js`: reusable SVG chart and network renderers. Include
theme.css, layout.css and grid-monitoring.css, and call after DOM initialization.

```js
LankaGridComponents.chart(container, {
  name: "Voltage", labels: ["Before", "After"], values: [0.928, 0.991],
  min: 0.9, max: 1.06, unit: "p.u.", threshold: 0.95,
  format: v => v.toFixed(3)
});
const diagram = LankaGridComponents.network(container, {
  nodes: LankaGridMonitoringData.assets,
  edges: LankaGridMonitoringData.edges,
  selectedId: "F-12",
  onSelect: node => console.log(node.id)
});
diagram.zoomBy(.25);
diagram.reset();
diagram.select("T-04");
diagram.setFilter("critical");
```

Node shape: {id, name, type, x, y, parent, voltage, load, kw, status, source,
phase, optional phaseV/phaseI and component-specific fields}. Edges: {from, to,
optional open, reverse}. Default canvas: 1120 × 620. Chart options include type,
color, threshold and format; null chart values mean unavailable/not applicable.
phaseChart(container,{labels,profiles:{R:[...],Y:[...],B:[...]}}) renders the three
phase series. These functions do not fetch data or control devices.

### Remaining integrations (not completed in this GUI)

- Real grid data, engineering model validation, real AI and verified recommendations,
  settings-driven thresholds, authorization and backend persistence.
- Actual audit history covering engineer decisions, DSL changes, SIL/HIL, approvals
  and deployment (the playback view shows only sample grid events and recommendations).
- Workbench reuse of the shared components, solution accept/modify/reject workflow,
  SIL/HIL hardware connection, approval and physical deployment belong to the
  coordinated engineering/backend work. No candidate can trigger physical operations.

Validated with JavaScript syntax, HTML reference and protected route checks, plus
DOM-harness component and controller tests. Visual browser testing is still needed.


## UI refinement — distinct views and sample dates

Dashboard keeps the four reference metrics, a compact status strip, network preview,
incident links, reliability metric toggle and communication summary. Click an asset
to preview key values, then inspect it on the Digital Twin page. Dashboard incident links
open the selected incident on that page. Notifications remain the teammate's separate
mock message inbox, not a synchronized incident store.

Digital Twin uses three asset inspector views (Overview, Phases, Diagnostics) and
three investigation views (Asset inventory, Incidents, Event history). Incident details
are separated into Evidence, Causes & impact and Recommendation. The playback selection
filters incidents and events to the selected synthetic snapshot. Candidate recommendations
still only link to the existing Workbench.

Analytics uses six grouped widgets. The sample date ranges are anchored to 17 Dec 2026
and represent supplied samples, not current live dates. The 24h preset has partial sample
coverage (00:00–18:00); 7d means 11–17 Dec; 30d means 18 Nov–17 Dec in sample buckets.
Select a period to highlight it across charts, or use Data table to inspect all nine
required metrics and phase voltages with exact period labels. Select different reliability
or fault/restoration metrics on their widgets. Feeder bars always show the latest snapshot.
Do not treat a sample-bucket total as a validated utility aggregate.

Device Health groups communication status into a donut and quality summary. The compact
sensor table opens a detail panel with voltage comparison bars, residual, dates and
calibration status. Unavailable measured readings are not replaced with estimates.

All original mock-data and auth/Workbench files remain unchanged. The latest UI remains
a GUI prototype: no verified recommendations, real audit history, live telemetry, real
sensor monitoring, deployment or physical operations. Interaction checks run in a
DOM harness; visual verification in Live Server is still required.

### Dashboard voltage-stability refinement

The Dashboard trend now shows minimum voltage across the same four synthetic
Digital Twin snapshots. The dashed line is the illustrative lower voltage limit.
The points represent successive snapshots, not evenly spaced time intervals.
SAIDI and SAIFI headline metrics remain, and reliability trend charts are in Analytics.
