import { CameraProvider, CAMERA_STATUS } from './CameraProvider';

/**
 * PROTOTYPE CAMERA — LAPTOP WEBCAM
 * ----------------------------------
 * Uses the browser's standard navigator.mediaDevices.getUserMedia() API.
 * This is a stand-in for the real outdoor AI camera described in the
 * POND-SHIELD concept; it exists only to prove the software workflow during
 * a physical, in-person demonstration. It is never represented as final
 * field hardware anywhere in the UI.
 *
 * The webcam only activates when start() is explicitly called (i.e. the
 * user clicks "Start Camera") - it never auto-activates on page load, and
 * stop() always fully releases the media stream.
 */
export class LaptopWebcamProvider extends CameraProvider {
  constructor() {
    super();
    this.stream = null;
    this.status = CAMERA_STATUS.OFFLINE;
  }

  async start(videoEl) {
    if (!navigator.mediaDevices?.getUserMedia) {
      this.status = CAMERA_STATUS.UNAVAILABLE;
      throw new Error('Camera unavailable. Please check camera permissions.');
    }
    this.status = CAMERA_STATUS.INITIALIZING;
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      if (videoEl) {
        videoEl.srcObject = this.stream;
        await videoEl.play();
      }
      this.status = CAMERA_STATUS.ONLINE;
      return this.status;
    } catch (err) {
      this.status = err?.name === 'NotAllowedError' ? CAMERA_STATUS.PERMISSION_DENIED : CAMERA_STATUS.UNAVAILABLE;
      throw new Error(
        err?.name === 'NotAllowedError'
          ? 'Camera permission denied. Please allow camera access to continue.'
          : 'Camera unavailable. Please check camera permissions.'
      );
    }
  }

  stop() {
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = null;
    this.status = CAMERA_STATUS.OFFLINE;
  }

  captureFrame(videoEl) {
    if (!videoEl || !videoEl.videoWidth) return null;
    const canvas = document.createElement('canvas');
    canvas.width = videoEl.videoWidth;
    canvas.height = videoEl.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
    // Watermark so any exported evidence is unmistakably prototype output
    ctx.fillStyle = 'rgba(11,61,52,0.75)';
    ctx.fillRect(0, canvas.height - 22, canvas.width, 22);
    ctx.fillStyle = '#F0F8F6';
    ctx.font = '12px sans-serif';
    ctx.fillText('POND-SHIELD PROTOTYPE EVIDENCE', 8, canvas.height - 7);
    return canvas.toDataURL('image/jpeg', 0.85);
  }

  getStatus() {
    return this.status;
  }
}
