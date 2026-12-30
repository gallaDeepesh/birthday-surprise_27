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
  private recorder: MediaRecorder | null = null;
  private chunks: Blob[] = [];
  recordedBlob: Blob | null = null;
  recordedMime = '';

  startRecording() {
    if (!this.stream) throw new Error('No camera stream');
    this.chunks = [];
    this.recordedBlob = null;
    const mime = this.pickMimeType();
    this.recorder = new MediaRecorder(this.stream, {
      ...(mime ? { mimeType: mime } : {}),
      videoBitsPerSecond: 3_000_000,   // keeps file size safe on phones
      audioBitsPerSecond: 128_000,
    });
    this.recordedMime = this.recorder.mimeType || mime;
    this.recorder.ondataavailable = e => { if (e.data.size) this.chunks.push(e.data); };
    this.recorder.start(1000);
  }

  stopRecording(): Promise<Blob | null> {
    return new Promise(resolve => {
      const r = this.recorder;
      if (!r || r.state === 'inactive') { resolve(this.recordedBlob); return; }
      r.onstop = () => {
        this.recordedBlob = new Blob(this.chunks, { type: this.recordedMime });
        this.chunks = [];
        this.stopCamera();
        resolve(this.recordedBlob);
      };
      r.stop();
    });
  }
  stopCamera() {
    this.stream?.getTracks().forEach(t => t.stop());
    this.stream = null;
    this.releaseAwake();
  }
}