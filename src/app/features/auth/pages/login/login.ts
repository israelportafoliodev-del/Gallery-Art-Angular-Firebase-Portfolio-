import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly loading = signal(false);
  readonly step = signal<'login' | 'enroll' | 'challenge'>('login');
  readonly error = signal('');
  readonly notice = signal('');
  readonly secret = signal('');
  code = '';

  async login(): Promise<void> {
    if (this.loading()) return;
    this.loading.set(true);
    this.error.set('');
    this.notice.set('');
    try {
      const result = await this.auth.login();
      if (result === 'authenticated') {
        await this.router.navigate(['/admin']);
      } else if (result === 'forbidden') {
        this.error.set('Esta cuenta aún no tiene acceso de administrador.');
      } else {
        if (result === 'enroll') this.secret.set(await this.auth.beginEnrollment());
        this.step.set(result);
      }
    } catch {
      this.error.set('No se pudo iniciar sesión. Comprueba la cuenta y vuelve a intentarlo.');
    } finally {
      this.loading.set(false);
    }
  }

  async verify(): Promise<void> {
    if (this.loading() || !/^\d{6}$/.test(this.code)) return;
    this.loading.set(true);
    this.error.set('');
    try {
      if (this.step() === 'enroll') {
        await this.auth.enroll(this.code);
        this.step.set('login');
        this.notice.set('Autenticador vinculado. Vuelve a iniciar sesión con Google y usa un código nuevo.');
      } else if (await this.auth.completeChallenge(this.code)) {
        await this.router.navigate(['/admin']);
      } else {
        this.step.set('login');
        this.error.set('Esta cuenta ya no tiene acceso de administrador.');
      }
    } catch {
      this.error.set('Código inválido o vencido. Usa el siguiente código de tu autenticador.');
    } finally {
      this.code = '';
      if (this.step() !== 'enroll') this.secret.set('');
      this.loading.set(false);
    }
  }

  async cancel(): Promise<void> {
    await this.auth.logout();
    this.code = '';
    this.secret.set('');
    this.error.set('');
    this.step.set('login');
  }
}
