import { CameraProvider, CAMERA_STATUS } from './CameraProvider';

/**
 * FUTURE DEPLOYMENT — outdoor IP camera / CCTV / ESP32-CAM.
 * -----------------------------------------------------------
 * Not implemented in this prototype. Exists so the "Camera Source" dropdown
 * in Settings/AI Camera can show the real deployment target and so the
 * eventual implementation has a clear place to live: point `streamUrl` at
 * an MJPEG/RTSP-over-WebRTC endpoint exposed by the field device and wire
 * it up the same way LaptopWebcamProvider wires a MediaStream.
 */
export class ExternalCameraProvider extends CameraProvider {
  constructor(streamUrl) {
    super();
    this.streamUrl = streamUrl;
    this.status = CAMERA_STATUS.OFFLINE;
  }

  async start() {
    this.status = CAMERA_STATUS.UNAVAILABLE;
    throw new Error(
      'External camera integration is not connected yet. This is reserved for future outdoor AI camera / ESP32-CAM deployment.'
    );
  }

  stop() {
    this.status = CAMERA_STATUS.OFFLINE;
  }

  captureFrame() {
    return null;
  }

  getStatus() {
    return this.status;
  }
}
