import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { AuthRequest } from '../../core/models/auth.model';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login-page.component.html',
  styleUrl: './login-page.component.css',
})
export class LoginPageComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = signal<AuthRequest>({
    identification: '',
    password: '',
  });

  login() {
    this.loading.set(true);
    this.error.set(null);

    this.auth.login(this.form()).subscribe({
      next: response => {
        this.auth.saveSession(response);
        this.loading.set(false);
        this.router.navigateByUrl('/customers');
      },
      error: () => {
        this.error.set('Identificación o contraseña incorrecta.');
        this.loading.set(false);
      },
    });
  }

  updateForm<K extends keyof AuthRequest>(key: K, value: AuthRequest[K]) {
    this.form.update(current => ({
      ...current,
      [key]: value,
    }));
  }
}
