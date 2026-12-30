import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);

  password = '';
  videoUrl = '';

  get unlocked(): boolean {
    return !!this.videoUrl;
  }

  async unlock(pw: string): Promise<'ok' | 'wrong' | 'error'> {
    try {
      const res = await firstValueFrom(
        this.http.post<{ videoUrl: string }>('/api/unlock', { password: pw })
      );
      this.password = pw;
      this.videoUrl = res.videoUrl;
      return 'ok';
    } catch (e) {
      return e instanceof HttpErrorResponse && e.status === 401 ? 'wrong' : 'error';
    }
  }
}