/**
 * PROTOTYPE CORRELATION LOGIC
 * ----------------------------
 * correlateEvents() is the core feature of POND-SHIELD: it cross-checks an
 * AI-camera detection event against recent sensor readings to decide how
 * seriously the system should treat it. This is a simplified rule-based
 * model built for demonstration - a production system would likely use a
 * trained classifier and calibrated thresholds per pond.
 *
 * Rules (see PPT section "How It Works" / spec section 27):
 *  - garbage dumping detected AND turbidity rises significantly -> HIGH/CRITICAL
 *  - floating waste detected but sensors normal                -> MEDIUM
 *  - turbidity suddenly increases without a camera detection    -> MEDIUM
 *  - multiple sensor parameters abnormal at once                -> HIGH
 */

const TURBIDITY_SPIKE_PCT = 60; // % rise counted as "significant"
const DO_DROP_PCT = 12;

function pctChange(before, after) {
  if (!before) return 0;
  return ((after - before) / before) * 100;
}

function detectSensorAnomaly(previousReading, currentReading) {
  const anomalies = [];
  if (!previousReading) return anomalies;

  const turbidityRise = pctChange(previousReading.turbidity, currentReading.turbidity);
  if (turbidityRise >= TURBIDITY_SPIKE_PCT) {
    anomalies.push({
      parameter: 'turbidity',
      message: `Turbidity +${turbidityRise.toFixed(0)}% (${previousReading.turbidity} -> ${currentReading.turbidity} NTU)`,
      severity: turbidityRise >= 150 ? 'CRITICAL' : 'HIGH',
    });
  }

  const doDrop = pctChange(previousReading.dissolvedOxygen, currentReading.dissolvedOxygen);
  if (doDrop <= -DO_DROP_PCT) {
    anomalies.push({
      parameter: 'dissolvedOxygen',
      message: `DO fell ${Math.abs(doDrop).toFixed(0)}% (${previousReading.dissolvedOxygen} -> ${currentReading.dissolvedOxygen} mg/L)`,
      severity: 'MEDIUM',
    });
  }

  if (currentReading.ph < 6.0 || currentReading.ph > 9.0) {
    anomalies.push({
      parameter: 'ph',
      message: `pH out of safe band (${currentReading.ph})`,
      severity: 'HIGH',
    });
  }

  const ecRise = pctChange(previousReading.ecTds, currentReading.ecTds);
  if (ecRise >= 40) {
    anomalies.push({
      parameter: 'ecTds',
      message: `EC/TDS +${ecRise.toFixed(0)}% (${previousReading.ecTds} -> ${currentReading.ecTds} µS/cm)`,
      severity: 'MEDIUM',
    });
  }

  const waterDrop = pctChange(previousReading.waterLevel, currentReading.waterLevel);
  if (waterDrop <= -20) {
    anomalies.push({
      parameter: 'waterLevel',
      message: `Water level dropped ${Math.abs(waterDrop).toFixed(0)}%`,
      severity: 'MEDIUM',
    });
  }

  return anomalies;
}

/**
 * @param {Object|null} cameraEvent - CameraDetection or null if none fired
 * @param {Array} sensorAnomalies   - output of detectSensorAnomaly()
 * @returns {{risk:string, reasons:string[], correlation:string}}
 */
function correlateEvents(cameraEvent, sensorAnomalies = []) {
  const reasons = [];
  const hasTurbiditySpike = sensorAnomalies.some((a) => a.parameter === 'turbidity');
  const hasCamera = Boolean(cameraEvent);
  const cameraType = cameraEvent?.type;

  let risk = 'LOW';
  let correlation = 'NONE';

  if (hasCamera && cameraType === 'garbage_dumping' && hasTurbiditySpike) {
    risk = 'CRITICAL';
    correlation = 'HIGH';
    reasons.push('Garbage dumping detected with a matching turbidity spike');
  } else if (hasCamera && cameraType === 'garbage_dumping') {
    risk = 'HIGH';
    correlation = 'MEDIUM';
    reasons.push('Garbage dumping detected by AI camera');
  } else if (hasCamera && cameraType === 'floating_waste' && sensorAnomalies.length === 0) {
    risk = 'MEDIUM';
    correlation = 'LOW';
    reasons.push('Floating waste detected but sensor readings remain normal');
  } else if (hasCamera && cameraType === 'floating_waste') {
    risk = 'HIGH';
    correlation = 'MEDIUM';
    reasons.push('Floating waste detected alongside sensor anomalies');
  } else if (!hasCamera && hasTurbiditySpike) {
    risk = 'MEDIUM';
    correlation = 'LOW';
    reasons.push('Sudden turbidity increase with no camera detection');
  } else if (!hasCamera && sensorAnomalies.length >= 2) {
    risk = 'HIGH';
    correlation = 'MEDIUM';
    reasons.push('Multiple sensor parameters abnormal simultaneously');
  } else if (sensorAnomalies.length === 1) {
    risk = 'LOW';
    correlation = 'LOW';
    reasons.push('Single minor sensor anomaly');
  }

  if (sensorAnomalies.length) {
    reasons.push(...sensorAnomalies.map((a) => a.message));
  }

  return {
    risk, // LOW | MEDIUM | HIGH | CRITICAL
    correlation, // NONE | LOW | MEDIUM | HIGH
    reasons,
    model: 'Prototype correlation logic v1',
  };
}

module.exports = { detectSensorAnomaly, correlateEvents };
