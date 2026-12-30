import { AfterViewInit, Component, ElementRef, ViewChild, inject } from '@angular/core';
import { VideoService } from '../../services/video.service';

@Component({
  selector: 'app-camera-recorder',
  template: `<video #p autoplay muted playsinline></video>`,
  styles: [`
    video { position: fixed; right: 12px; bottom: 12px; width: 28vw; max-width: 140px;
      border-radius: 12px; transform: scaleX(-1); border: 2px solid #fff; z-index: 5;
      box-shadow: 0 2px 10px #0006; background: #000; }
  `],
})
export class CameraRecorder implements AfterViewInit {
  private svc = inject(VideoService);
  @ViewChild('p') p!: ElementRef<HTMLVideoElement>;
  ngAfterViewInit() { this.p.nativeElement.srcObject = this.svc.stream; }
}