/**
 * POND-SHIELD Data Models
 * -----------------------
 * These are documentation-only JSDoc typedefs describing the shape of every
 * record stored in the JSON data layer (see database/db.js). Plain objects
 * are used at runtime; this file exists so every table has one clear,
 * reusable definition instead of scattering shapes across controllers.
 */

/**
 * @typedef {Object} Pond
 * @property {string} id            - internal row id
 * @property {string} pondId        - public ID, e.g. "PND-001"
 * @property {string} name
 * @property {string} location
 * @property {number} latitude
 * @property {number} longitude
 * @property {string} district
 * @property {string} state
 * @property {string} panchayat
 * @property {string} pondType
 * @property {string} responsibleAuthority
 * @property {string} installationDate
 * @property {number} healthScore   - 0-100, prototype scoring model
 * @property {'HEALTHY'|'AT_RISK'|'CRITICAL'} status
 * @property {Object} device        - { esp32, sensorsOnline, sensorsTotal, camera, connectivity, lastSync }
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/**
 * @typedef {Object} SensorReading
 * @property {string} id
 * @property {string} pondId
 * @property {string} timestamp
 * @property {number} ph
 * @property {number} turbidity        - NTU
 * @property {number} temperature      - Celsius
 * @property {number} dissolvedOxygen  - mg/L
 * @property {number} ecTds            - microS/cm
 * @property {number} waterLevel       - meters
 */

/**
 * @typedef {Object} CameraDetection
 * @property {string} id
 * @property {string} pondId
 * @property {string} cameraId
 * @property {string} timestamp
 * @property {'garbage_dumping'|'floating_waste'|'visible_pollution'|'no_issue'} type
 * @property {number} confidence   - 0-1
 * @property {string} location
 * @property {string} imageUrl
 * @property {'NO_ISSUE'|'SUSPICIOUS'|'CONFIRMED_POLLUTION'} status
 */

/**
 * @typedef {Object} Alert
 * @property {string} id             - e.g. "ALT-1024"
 * @property {string} pondId
 * @property {string} pondName
 * @property {string} type
 * @property {'LOW'|'MEDIUM'|'HIGH'|'CRITICAL'} severity
 * @property {string} date
 * @property {string} time
 * @property {'NEW'|'ACKNOWLEDGED'|'UNDER_INVESTIGATION'|'RESOLVED'} status
 * @property {boolean} evidence
 * @property {string} assignedAuthority
 */

/**
 * @typedef {Object} Incident
 * @property {string} id             - e.g. "INC-2026-001"
 * @property {string} pondId
 * @property {string} type
 * @property {'LOW'|'MEDIUM'|'HIGH'|'CRITICAL'} severity
 * @property {string} date
 * @property {string} time
 * @property {string} location
 * @property {Object} sensorEvidence
 * @property {Object} cameraEvidence
 * @property {'OPEN'|'VERIFIED'|'INSPECTION_STARTED'|'ACTION_TAKEN'|'RESOLVED'} status
 * @property {string} assignedAuthority
 * @property {Array}  timeline
 */

/**
 * @typedef {Object} Action
 * @property {string} id
 * @property {string} incidentId
 * @property {string} actionType
 * @property {string} assignedTo
 * @property {string} date
 * @property {string} description
 * @property {'PENDING'|'IN_PROGRESS'|'COMPLETED'} status
 * @property {string} remarks
 */

/**
 * @typedef {Object} User
 * @property {string} id
 * @property {string} name
 * @property {string} email
 * @property {string} role
 */

module.exports = {};
