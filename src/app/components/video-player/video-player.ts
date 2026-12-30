import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import Hls from 'hls.js';
import { AuthService } from '../../services/auth.service';
import { VideoService } from '../../services/video.service';
import { CameraRecorder } from '../camera-recorder/camera-recorder';

@Component({
  selector: 'app-video-player',
  imports: [CameraRecorder],
  templateUrl: './video-player.html',
  styleUrl: './video-player.css',
})
export class VideoPlayer implements AfterViewInit, OnDestroy {
  private auth = inject(AuthService);
  private videoSvc = inject(VideoService);
  private router = inject(Router);
  private hls?: Hls;

  @ViewChild('vid') vid!: ElementRef<HTMLVideoElement>;
  state = signal<'ready' | 'playing' | 'finishing'>('ready');
  error = signal('');

  ngAfterViewInit() {
    if (!this.videoSvc.stream) { this.router.navigate(['/home']); return; }
    const url = this.auth.videoUrl;
    const v = this.vid.nativeElement;
    const nativeHls = v.canPlayType('application/vnd.apple.mpegurl');
    if (url.includes('.m3u8') && !nativeHls && Hls.isSupported()) {
      this.hls = new Hls();
      this.hls.loadSource(url);
      this.hls.attachMedia(v);
    } else {
      v.src = url;
    }
  }

  async play() {
    try {
      this.videoSvc.startRecording();
      await this.videoSvc.keepAwake();
      await this.vid.nativeElement.play();
      this.state.set('playing');
    } catch {
      await this.videoSvc.stopRecording();
      this.error.set('Couldn’t start the video. Please go back and try again.');
    }
  }

  async onEnded() {
    this.state.set('finishing');
    await this.videoSvc.stopRecording();
    this.router.navigate(['/done']);
  }

  ngOnDestroy() { this.hls?.destroy(); }
}