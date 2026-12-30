import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-password',
  imports: [FormsModule],
  templateUrl: './password.html',
  styleUrl: './password.css',
})
export class Password {
  private auth = inject(AuthService);
  private router = inject(Router);

  pw = '';
  message = signal('');
  loading = signal(false);

  async submit() {
    if (!this.pw.trim()) return;
    this.loading.set(true);
    this.message.set('');
    const result = await this.auth.unlock(this.pw.trim());
    this.loading.set(false);
    if (result === 'ok') this.router.navigate(['/home']);
    else this.message.set(result === 'wrong'
      ? 'That password isn’t right. Check the card in your gift 💝'
      : 'Something went wrong. Please try again.');
  }
}