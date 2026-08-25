/**
 * CameraProvider abstraction (spec section 27A - "Future Deployment Architecture").
 * ------------------------------------------------------------------------------
 * The AI Camera page never talks to getUserMedia (or any camera SDK) directly.
 * It only talks to a CameraProvider with this contract, so the laptop webcam
 * used in the physical prototype demo can later be swapped for an outdoor
 * IP camera / CCTV / ESP32-CAM feed without touching any UI code.
 *
 * Implementations:
 *  - LaptopWebcamProvider   -> browser getUserMedia() (used in this prototype)
 *  - ExternalCameraProvider -> stub for a future RTSP/HTTP camera stream
 *
 * Contract every provider must implement:
 *   async start(videoEl)   -> attaches a live stream to the given <video> element
 *   stop()                 -> releases the stream/resources
 *   captureFrame(videoEl)  -> returns a base64 data URL snapshot of the current frame
 *   getStatus()            -> 'OFFLINE' | 'INITIALIZING' | 'ONLINE' | 'PERMISSION_DENIED'
 */

export const CAMERA_STATUS = {
  OFFLINE: 'OFFLINE',
  INITIALIZING: 'INITIALIZING',
  ONLINE: 'ONLINE',
  PERMISSION_DENIED: 'PERMISSION_DENIED',
  UNAVAILABLE: 'UNAVAILABLE',
};

export class CameraProvider {
  async start(/* videoEl */) {
    throw new Error('start() not implemented');
  }
  stop() {
    throw new Error('stop() not implemented');
  }
  captureFrame(/* videoEl */) {
    throw new Error('captureFrame() not implemented');
  }
  getStatus() {
    return CAMERA_STATUS.OFFLINE;
  }
}
