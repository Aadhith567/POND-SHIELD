##  POND-SHIELD


### Smart Water Body Protection System — AI + IoT Monitoring for India's Ponds


### A functional full-stack prototype: React/Vite frontend + Express backend, implementing the full:


### \*\*SENSE → WATCH → CORRELATE → ALERT → ACT → VERIFY → RECORD\*\*

## workflow described in the project brief.

### > \*\*This is a prototype.\*\* No physical ESP32 hardware is connected. Sensor data is simulated by \*\*Demo Mode\*\*. The AI camera page uses your \*\*laptop's webcam\*\* as a stand-in for the outdoor AI camera, with either a real (best-effort) browser object-detection model or a clearly-labelled \*\*Simulated AI Event\*\*. Nothing here is presented as connected to real field hardware.


# \---

## 1. Folder Structure

### pond-shield/

### ├── backend/

### │   ├── controllers/       # Request handlers

### │   ├── routes/             # Express routers

### │   ├── services/           # Health score, correlation, alerts, demo simulator

### │   ├── models/schema.js    # JSDoc data model reference

### │   ├── database/           # JSON file-store database + seed generator

### │   ├── server.js

### │   └── package.json

### │

### ├── frontend/

### │   ├── src/

### │   │   ├── components/     # Reusable UI components

### │   │   ├── pages/          # Application pages

### │   │   ├── layouts/        # Sidebar, AppLayout, NotificationBell

### │   │   ├── charts/         # SensorLineChart

### │   │   ├── services/       # API, camera and AI services

### │   │   ├── context/        # AuthContext, DemoModeContext

### │   │   ├── utils/          # Status, severity and sensor helpers

### │   │   ├── App.jsx

### │   │   └── main.jsx

### │   │

### │   ├── public/demo-media/  # Placeholder SVGs for simulated AI camera

### │   └── package.json

### │

### └── README.md

