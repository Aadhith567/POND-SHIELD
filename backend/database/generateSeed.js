/**
 * Generates database/seed.json with realistic mock data:
 * - 10 ponds across Tamil Nadu districts
 * - 15+ historical sensor readings per pond
 * - 10+ pollution incidents with evidence + timelines
 * - matching alerts and a handful of corrective actions
 *
 * Run with: node database/generateSeed.js
 */

const fs = require('fs');
const path = require('path');
const { nanoid } = require('nanoid');
const { calculatePondHealthScore } = require('../services/healthScoreService');

function id() {
  return nanoid(10);
}

const PONDS_BASE = [
  { pondId: 'PND-001', name: 'Periya Kulam', location: 'Anna Nagar, Madurai', district: 'Madurai', lat: 9.9252, lng: 78.1198, panchayat: 'Madurai Corporation', type: 'Urban Pond' },
  { pondId: 'PND-002', name: 'Chinna Eri', location: 'Sivaganga Road', district: 'Sivaganga', lat: 9.8433, lng: 78.4809, panchayat: 'Sivaganga Panchayat', type: 'Village Pond' },
  { pondId: 'PND-003', name: 'Vellai Kulam', location: 'Melur Taluk', district: 'Madurai', lat: 10.0356, lng: 78.3378, panchayat: 'Melur Panchayat', type: 'Irrigation Tank' },
  { pondId: 'PND-004', name: 'Rajakulam', location: 'Thanjavur Town', district: 'Thanjavur', lat: 10.7870, lng: 79.1378, panchayat: 'Thanjavur Municipality', type: 'Temple Pond' },
  { pondId: 'PND-005', name: 'Karuppan Eri', location: 'Trichy Bypass', district: 'Tiruchirappalli', lat: 10.7905, lng: 78.7047, panchayat: 'Tiruchirappalli Corporation', type: 'Urban Pond' },
  { pondId: 'PND-006', name: 'Then Kulam', location: 'Theni District Rd', district: 'Theni', lat: 10.0104, lng: 77.4768, panchayat: 'Theni Panchayat', type: 'Village Pond' },
  { pondId: 'PND-007', name: 'Sengulam', location: 'Ramanathapuram', district: 'Ramanathapuram', lat: 9.3639, lng: 78.8395, panchayat: 'Ramanathapuram ULB', type: 'Irrigation Tank' },
  { pondId: 'PND-008', name: 'Nila Kulam', location: 'Dindigul Fort Rd', district: 'Dindigul', lat: 10.3624, lng: 77.9695, panchayat: 'Dindigul Municipality', type: 'Urban Pond' },
  { pondId: 'PND-009', name: 'Pon Eri', location: 'Virudhunagar', district: 'Virudhunagar', lat: 9.5851, lng: 77.9581, panchayat: 'Virudhunagar Panchayat', type: 'Village Pond' },
  { pondId: 'PND-010', name: 'Then Then Eri', location: 'Sivakasi Road', district: 'Virudhunagar', lat: 9.4491, lng: 77.7973, panchayat: 'Sivakasi ULB', type: 'Temple Pond' },
];

// Manually chosen health profile per pond so the demo has a good mix
const PROFILES = ['healthy', 'healthy', 'healthy', 'at_risk', 'at_risk', 'healthy', 'at_risk', 'critical', 'healthy', 'at_risk'];

function baseReadingForProfile(profile) {
  if (profile === 'healthy') {
    return { ph: 7.2, turbidity: 14, temperature: 27.5, dissolvedOxygen: 6.8, ecTds: 420, waterLevel: 2.8 };
  }
  if (profile === 'at_risk') {
    return { ph: 6.7, turbidity: 42, temperature: 29.5, dissolvedOxygen: 4.6, ecTds: 780, waterLevel: 1.6 };
  }
  return { ph: 6.1, turbidity: 78, temperature: 31.5, dissolvedOxygen: 2.4, ecTds: 1450, waterLevel: 0.9 };
}

function jitter(value, mag) {
  return Number((value + (Math.random() - 0.5) * 2 * mag).toFixed(2));
}

function buildSensorHistory(pondId, profile, count = 18) {
  const readings = [];
  const base = baseReadingForProfile(profile);
  const now = Date.now();
  for (let i = count - 1; i >= 0; i -= 1) {
    const timestamp = new Date(now - i * 6 * 60 * 60 * 1000).toISOString(); // every 6 hours back
    readings.push({
      id: id(),
      pondId,
      timestamp,
      ph: Math.max(5.5, jitter(base.ph, 0.25)),
      turbidity: Math.max(2, Math.round(jitter(base.turbidity, 6))),
      temperature: jitter(base.temperature, 1.2),
      dissolvedOxygen: Math.max(0.5, jitter(base.dissolvedOxygen, 0.4)),
      ecTds: Math.max(60, Math.round(jitter(base.ecTds, 60))),
      waterLevel: Math.max(0.2, jitter(base.waterLevel, 0.15)),
    });
  }
  return readings;
}

function buildDevice(profile) {
  if (profile === 'critical') {
    return { esp32: 'ONLINE', sensorsOnline: 5, sensorsTotal: 6, camera: 'ONLINE', connectivity: 'FAIR', lastSync: new Date().toLocaleTimeString('en-IN') };
  }
  return { esp32: 'ONLINE', sensorsOnline: 6, sensorsTotal: 6, camera: 'ONLINE', connectivity: 'GOOD', lastSync: new Date().toLocaleTimeString('en-IN') };
}

const AUTHORITIES = ['Madurai Corporation - Env. Cell', 'Panchayat Water Committee', 'ULB Sanitation Wing', 'District Water Board'];

function generate() {
  const ponds = [];
  const sensorReadings = [];
  const cameraDetections = [];
  const alerts = [];
  const incidents = [];
  const actions = [];

  PONDS_BASE.forEach((p, idx) => {
    const profile = PROFILES[idx];
    const history = buildSensorHistory(p.pondId, profile);
    sensorReadings.push(...history);
    const latest = history[history.length - 1];

    const detectionsForPond = [];
    if (profile !== 'healthy') {
      const confidence = profile === 'critical' ? 0.94 : 0.88;
      detectionsForPond.push({
        id: id(),
        pondId: p.pondId,
        cameraId: `CAM-${p.pondId.split('-')[1]}`,
        timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
        type: profile === 'critical' ? 'garbage_dumping' : 'floating_waste',
        confidence,
        location: 'North side of pond',
        imageUrl: '/demo-media/detection-1.svg',
        status: confidence > 0.85 ? 'CONFIRMED_POLLUTION' : 'SUSPICIOUS',
      });
    }
    cameraDetections.push(...detectionsForPond);

    const scoreResult = calculatePondHealthScore(latest, detectionsForPond);

    ponds.push({
      id: id(),
      pondId: p.pondId,
      name: p.name,
      location: p.location,
      latitude: p.lat,
      longitude: p.lng,
      district: p.district,
      state: 'Tamil Nadu',
      panchayat: p.panchayat,
      pondType: p.type,
      responsibleAuthority: AUTHORITIES[idx % AUTHORITIES.length],
      installationDate: '2026-02-01',
      healthScore: scoreResult.score,
      status: scoreResult.status,
      device: buildDevice(profile),
      createdAt: '2026-02-01T09:00:00.000Z',
      updatedAt: new Date().toISOString(),
    });
  });

  // 10 incidents with alerts + timeline + a couple of actions, spread across at_risk/critical ponds
  const eligiblePonds = ponds.filter((p) => p.status !== 'HEALTHY').concat(ponds.slice(0, 3));
  const incidentTypes = [
    'Garbage Dumping', 'Floating Waste', 'Correlated Pollution Event', 'Multiple Sensor Anomaly', 'High Turbidity',
  ];
  const statuses = ['OPEN', 'VERIFIED', 'INSPECTION_STARTED', 'ACTION_TAKEN', 'RESOLVED'];

  for (let i = 0; i < 10; i += 1) {
    const pond = eligiblePonds[i % eligiblePonds.length];
    const severity = ['MEDIUM', 'HIGH', 'HIGH', 'CRITICAL'][i % 4];
    const status = statuses[i % statuses.length];
    const daysAgo = i + 1;
    const ts = new Date(Date.now() - daysAgo * 20 * 60 * 60 * 1000);
    const date = ts.toISOString().slice(0, 10);
    const time = ts.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

    const incidentId = `INC-2026-${String(i + 1).padStart(3, '0')}`;
    const alertId = `ALT-${nanoid(6).toUpperCase()}`;

    alerts.push({
      id: alertId,
      pondId: pond.pondId,
      pondName: pond.name,
      type: incidentTypes[i % incidentTypes.length],
      severity,
      date,
      time,
      timestamp: ts.toISOString(),
      status: status === 'RESOLVED' ? 'RESOLVED' : (i % 2 === 0 ? 'ACKNOWLEDGED' : 'NEW'),
      evidence: true,
      assignedAuthority: pond.responsibleAuthority,
      reasons: ['Garbage dumping detected by AI camera', 'Turbidity +180% (18 -> 52 NTU)'],
      correlation: severity === 'CRITICAL' ? 'HIGH' : 'MEDIUM',
    });

    const timeline = [
      { time, label: 'Pollution detected', timestamp: ts.toISOString() },
      { time, label: 'Alert generated', timestamp: ts.toISOString() },
    ];
    if (status !== 'OPEN') timeline.push({ time, label: 'Authority acknowledged', timestamp: ts.toISOString() });
    if (['INSPECTION_STARTED', 'ACTION_TAKEN', 'RESOLVED'].includes(status)) {
      timeline.push({ time, label: 'Field inspection started', timestamp: ts.toISOString() });
    }
    if (['ACTION_TAKEN', 'RESOLVED'].includes(status)) {
      timeline.push({ time, label: 'Corrective action recorded', timestamp: ts.toISOString() });
    }
    if (status === 'RESOLVED') {
      timeline.push({ time, label: 'Incident resolved', timestamp: ts.toISOString() });
    }

    incidents.push({
      id: incidentId,
      alertId,
      pondId: pond.pondId,
      type: incidentTypes[i % incidentTypes.length],
      severity,
      date,
      time,
      timestamp: ts.toISOString(),
      location: `${['North', 'South', 'East', 'West'][i % 4]} side of pond`,
      sensorEvidence: {
        turbidity: [18, 52],
        dissolvedOxygen: [6.7, 5.9],
        ph: [7.1, 6.6],
      },
      cameraEvidence: {
        type: 'garbage_dumping',
        confidence: 0.9 + (i % 5) * 0.01,
        imageUrl: `/demo-media/detection-${(i % 4) + 1}.svg`,
      },
      status,
      assignedAuthority: pond.responsibleAuthority,
      timeline,
    });

    if (['ACTION_TAKEN', 'RESOLVED'].includes(status)) {
      actions.push({
        id: id(),
        incidentId,
        actionType: 'Waste Removal',
        assignedTo: pond.responsibleAuthority,
        date,
        description: 'Inspection completed. Waste removed from pond boundary.',
        status: status === 'RESOLVED' ? 'COMPLETED' : 'IN_PROGRESS',
        remarks: status === 'RESOLVED' ? 'Verified clean on follow-up visit.' : 'Awaiting follow-up verification.',
      });
    }
  }

  const users = [
    { id: id(), name: 'Authority Admin', email: 'admin@pondshield.demo', password: 'admin123', role: 'Authority Admin' },
  ];

  return { ponds, sensor_readings: sensorReadings, camera_detections: cameraDetections, alerts, incidents, actions, users };
}

const seed = generate();
fs.writeFileSync(path.join(__dirname, 'seed.json'), JSON.stringify(seed, null, 2));
console.log(`Seed generated: ${seed.ponds.length} ponds, ${seed.sensor_readings.length} readings, ${seed.incidents.length} incidents.`);
