/**
 * generateAlert() - turns a correlation-engine result into an Alert record,
 * and (when risk is HIGH/CRITICAL) an Incident record with evidence.
 *
 * Pipeline (see spec section 28):
 *   sensor data -> detectSensorAnomaly() -> camera event ->
 *   correlateEvents() -> risk score -> generateAlert() -> incident -> action
 */

const { nanoid } = require('nanoid');
const db = require('../database/db');

function nowParts() {
  const d = new Date();
  return {
    iso: d.toISOString(),
    date: d.toISOString().slice(0, 10),
    time: d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
  };
}

function severityFromRisk(risk) {
  return risk; // our risk vocabulary already matches severity vocabulary
}

function alertTypeFor(cameraEvent, anomalies) {
  if (cameraEvent?.type === 'garbage_dumping' && anomalies.length) return 'Correlated Pollution Event';
  if (cameraEvent?.type === 'garbage_dumping') return 'Garbage Dumping';
  if (cameraEvent?.type === 'floating_waste') return 'Floating Waste';
  if (anomalies.length >= 2) return 'Multiple Sensor Anomaly';
  if (anomalies.some((a) => a.parameter === 'turbidity')) return 'High Turbidity';
  if (anomalies.some((a) => a.parameter === 'dissolvedOxygen')) return 'Low Dissolved Oxygen';
  if (anomalies.some((a) => a.parameter === 'ph')) return 'Abnormal pH';
  if (anomalies.some((a) => a.parameter === 'ecTds')) return 'High EC/TDS';
  if (anomalies.some((a) => a.parameter === 'waterLevel')) return 'Low Water Level';
  return 'Sensor Anomaly';
}

/**
 * @param {Object} pond
 * @param {Object} correlationResult - from correlationService.correlateEvents()
 * @param {Array} anomalies
 * @param {Object|null} cameraEvent
 * @param {Object} readingPair - { previous, current }
 */
function generateAlert(pond, correlationResult, anomalies, cameraEvent, readingPair) {
  if (correlationResult.risk === 'LOW' && !cameraEvent && anomalies.length === 0) {
    return null; // nothing worth alerting on
  }

  const { iso, date, time } = nowParts();
  const alertsTable = db.table('alerts');

  const alert = {
    id: `ALT-${nanoid(6).toUpperCase()}`,
    pondId: pond.pondId,
    pondName: pond.name,
    type: alertTypeFor(cameraEvent, anomalies),
    severity: severityFromRisk(correlationResult.risk),
    date,
    time,
    timestamp: iso,
    status: 'NEW',
    evidence: Boolean(cameraEvent),
    assignedAuthority: pond.responsibleAuthority,
    reasons: correlationResult.reasons,
    correlation: correlationResult.correlation,
  };
  alertsTable.insert(alert);

  let incident = null;
  if (correlationResult.risk === 'HIGH' || correlationResult.risk === 'CRITICAL') {
    const incidentsTable = db.table('incidents');
    const count = incidentsTable.getAll().length + 1;
    incident = {
      id: `INC-2026-${String(count).padStart(3, '0')}`,
      alertId: alert.id,
      pondId: pond.pondId,
      type: alert.type,
      severity: alert.severity,
      date,
      time,
      timestamp: iso,
      location: cameraEvent?.location || pond.location,
      sensorEvidence: readingPair.previous
        ? {
            turbidity: [readingPair.previous.turbidity, readingPair.current.turbidity],
            dissolvedOxygen: [readingPair.previous.dissolvedOxygen, readingPair.current.dissolvedOxygen],
            ph: [readingPair.previous.ph, readingPair.current.ph],
          }
        : null,
      cameraEvidence: cameraEvent
        ? {
            type: cameraEvent.type,
            confidence: cameraEvent.confidence,
            imageUrl: cameraEvent.imageUrl,
          }
        : null,
      status: 'OPEN',
      assignedAuthority: pond.responsibleAuthority,
      timeline: [
        { time, label: 'Pollution detected', timestamp: iso },
        { time, label: 'Alert generated', timestamp: iso },
      ],
    };
    incidentsTable.insert(incident);
  }

  return { alert, incident };
}

module.exports = { generateAlert };
