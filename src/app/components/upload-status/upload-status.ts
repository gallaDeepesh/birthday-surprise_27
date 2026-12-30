import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { VideoService } from '../../services/video.service';

@Component({
  selector: 'app-upload-status',
  templateUrl: './upload-status.html',
})
export class UploadStatus {
  private svc = inject(VideoService);
  private router = inject(Router);
  blob = this.svc.recordedBlob;
  url = this.blob ? URL.createObjectURL(this.blob) : '';
  sizeMb = this.blob ? (this.blob.size / 1048576).toFixed(1) : '0';

  constructor() { if (!this.blob) this.router.navigate(['/home']); }

  download() {
    const ext = this.svc.recordedMime.includes('mp4') ? 'mp4' : 'webm';
    const a = document.createElement('a');
    a.href = this.url;
    a.download = `reaction.${ext}`;
    a.click();
  }
}