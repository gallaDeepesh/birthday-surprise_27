import { Injectable } from '@angular/core';

export type CameraResult = 'ok' | 'denied' | 'unsupported' | 'error';

@Injectable({ providedIn: 'root' })
export class VideoService {
  stream: MediaStream | null = null;
  private wakeLock: WakeLockSentinel | null = null;

  get supported(): boolean {
    return !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined';
  }

  async requestCamera(): Promise<CameraResult> {
    if (!this.supported) return 'unsupported';
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      return 'ok';
    } catch (e) {
      const name = (e as DOMException).name;
      return name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : 'error';
    }
  }

  // Picks a recording format this phone/browser can actually record
  pickMimeType(): string {
    const options = [
      'video/mp4;codecs=avc1,mp4a.40.2',
      'video/mp4',
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm',
    ];
    return options.find(t => MediaRecorder.isTypeSupported(t)) ?? '';
  }

  // Keeps the screen awake so the recording doesn't stop
  async keepAwake() {
    try {
      this.wakeLock = await navigator.wakeLock?.request('screen');
      document.addEventListener('visibilitychange', this.reacquire);
    } catch { /* not supported, fine */ }
  }

  private reacquire = async () => {
    if (document.visibilityState === 'visible' && this.wakeLock) {
      try { this.wakeLock = await navigator.wakeLock.request('screen'); } catch {}
    }
  };

  releaseAwake() {
    document.removeEventListener('visibilitychange', this.reacquire);
    this.wakeLock?.release().catch(() => {});
    this.wakeLock = null;
  }

  stopCamera() {
    this.stream?.getTracks().forEach(t => t.stop());
    this.stream = null;
    this.releaseAwake();
  }
}