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
