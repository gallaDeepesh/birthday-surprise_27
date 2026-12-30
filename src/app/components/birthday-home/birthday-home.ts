import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { VideoService } from '../../services/video.service';

@Component({
  selector: 'app-birthday-home',
  templateUrl: './birthday-home.html',
  styleUrl: './birthday-home.css',
})
export class BirthdayHome {
  private videoSvc = inject(VideoService);
  private router = inject(Router);

  herName = 'Her Name';          // <- change this
  agreed = signal(false);
  busy = signal(false);
  error = signal('');

  async start() {
    this.busy.set(true);
    this.error.set('');
    const result = await this.videoSvc.requestCamera();
    this.busy.set(false);

    if (result === 'ok') {
      this.router.navigate(['/watch']);
    } else if (result === 'denied') {
      this.error.set('Camera or microphone was blocked. Please allow both in your browser settings, then tap the button again.');
    } else if (result === 'unsupported') {
      this.error.set('This browser can’t record. Please open this link in Chrome (Android) or Safari (iPhone), not inside WhatsApp or Instagram.');
    } else {
      this.error.set('Couldn’t start the camera. Close other apps using it and try again.');
    }
  }
}