import { Routes, Router, CanActivateFn } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './services/auth.service';
import { Password } from './components/password/password';
import { BirthdayHome } from './components/birthday-home/birthday-home';
import { VideoPlayer } from './components/video-player/video-player';
import { UploadStatus } from './components/upload-status/upload-status';

const unlockedGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.unlocked ? true : inject(Router).createUrlTree(['/']);
};

export const routes: Routes = [
  { path: '', component: Password },
  { path: 'home', component: BirthdayHome, canActivate: [unlockedGuard] },
  { path: 'watch', component: VideoPlayer, canActivate: [unlockedGuard] },
  { path: 'done', component: UploadStatus, canActivate: [unlockedGuard] },
  { path: '**', redirectTo: '' },
];