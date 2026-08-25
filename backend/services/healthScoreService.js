/**
 * PROTOTYPE SCORING MODEL
 * ------------------------
 * calculatePondHealthScore() turns one sensor reading (+ optional recent
 * confirmed pollution events) into a 0-100 Pond Health Score.
 *
 * These thresholds are NOT official environmental standards. They are a
 * simplified, explainable prototype model built for demonstration purposes,
 * loosely inspired by common freshwater-quality ranges. Replace with
 * CPCB / state-board standards before any real deployment.
 *
 * Score bands:
 *   80-100 -> HEALTHY
 *   60-79  -> AT_RISK
 *   0-59   -> CRITICAL
 */

const IDEAL_RANGES = {
  ph: { min: 6.5, max: 8.5, ideal: 7.2 },
  turbidity: { good: 20, poor: 80 }, // NTU, lower is better
  temperature: { min: 20, max: 32, ideal: 27 }, // Celsius
  dissolvedOxygen: { good: 6, poor: 2 }, // mg/L, higher is better
  ecTds: { good: 800, poor: 2000 }, // microS/cm, lower is better
  waterLevel: { good: 1.5, poor: 0.4 }, // meters, higher is better (drought risk below)
};

function clampPercent(value) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function scorePh(ph) {
  const { min, max, ideal } = IDEAL_RANGES.ph;
  if (ph >= min && ph <= max) {
    const distance = Math.abs(ph - ideal);
    return clampPercent(100 - distance * 22);
  }
  const distance = ph < min ? min - ph : ph - max;
  return clampPercent(70 - distance * 35);
}

function scoreTurbidity(ntu) {
  const { good, poor } = IDEAL_RANGES.turbidity;
  if (ntu <= good) return clampPercent(100 - (ntu / good) * 15);
  if (ntu >= poor) return clampPercent(15 - (ntu - poor) * 0.1);
  const ratio = (ntu - good) / (poor - good);
  return clampPercent(85 - ratio * 70);
}

function scoreTemperature(temp) {
  const { min, max, ideal } = IDEAL_RANGES.temperature;
  if (temp >= min && temp <= max) {
    const distance = Math.abs(temp - ideal);
    return clampPercent(100 - distance * 6);
  }
  const distance = temp < min ? min - temp : temp - max;
  return clampPercent(65 - distance * 8);
}

function scoreDO(doVal) {
  const { good, poor } = IDEAL_RANGES.dissolvedOxygen;
  if (doVal >= good) return clampPercent(90 + (doVal - good) * 2);
  if (doVal <= poor) return clampPercent(20 - (poor - doVal) * 5);
  const ratio = (doVal - poor) / (good - poor);
  return clampPercent(20 + ratio * 70);
}

function scoreEcTds(ec) {
  const { good, poor } = IDEAL_RANGES.ecTds;
  if (ec <= good) return clampPercent(100 - (ec / good) * 10);
  if (ec >= poor) return clampPercent(20 - (ec - poor) * 0.02);
  const ratio = (ec - good) / (poor - good);
  return clampPercent(90 - ratio * 70);
}

function scoreWaterLevel(level) {
  const { good, poor } = IDEAL_RANGES.waterLevel;
  if (level >= good) return clampPercent(85 + (level - good) * 8);
  if (level <= poor) return clampPercent(15);
  const ratio = (level - poor) / (good - poor);
  return clampPercent(15 + ratio * 70);
}

const WEIGHTS = {
  ph: 0.18,
  turbidity: 0.22,
  temperature: 0.12,
  dissolvedOxygen: 0.22,
  ecTds: 0.14,
  waterLevel: 0.12,
};

/**
 * @param {Object} reading - SensorReading-shaped object
 * @param {Array}  recentPollutionEvents - confirmed CameraDetection[] in the recent window
 * @returns {{score:number, status:string, breakdown:Object, label:string}}
 */
function calculatePondHealthScore(reading, recentPollutionEvents = []) {
  const breakdown = {
    ph: scorePh(reading.ph),
    turbidity: scoreTurbidity(reading.turbidity),
    temperature: scoreTemperature(reading.temperature),
    dissolvedOxygen: scoreDO(reading.dissolvedOxygen),
    ecTds: scoreEcTds(reading.ecTds),
    waterLevel: scoreWaterLevel(reading.waterLevel),
  };

  let weighted = Object.keys(WEIGHTS).reduce(
    (sum, key) => sum + breakdown[key] * WEIGHTS[key],
    0
  );

  // Confirmed visual pollution events pull the score down directly -
  // sensors alone can miss visible dumping that hasn't yet changed
  // water chemistry enough to register.
  const confirmed = recentPollutionEvents.filter(
    (e) => e.status === 'CONFIRMED_POLLUTION'
  );
  if (confirmed.length > 0) {
    const penalty = Math.min(35, confirmed.length * 18);
    weighted = Math.max(0, weighted - penalty);
  }

  const score = clampPercent(weighted);
  let status = 'CRITICAL';
  let label = 'Critical';
  if (score >= 80) {
    status = 'HEALTHY';
    label = 'Good';
  } else if (score >= 60) {
    status = 'AT_RISK';
    label = 'Moderate';
  }

  return {
    score,
    status,
    label,
    breakdown,
    model: 'Prototype scoring model v1',
  };
}

module.exports = {
  calculatePondHealthScore,
  IDEAL_RANGES,
};
