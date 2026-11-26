import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { tap } from 'rxjs/operators';
import { ApiService } from './api.service';
import { Role, Session, User } from './models';

const TOKEN_KEY = 'taskhive.token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);

  readonly user = signal<User | null>(null);
  readonly isLoggedIn = computed(() => this.user() !== null);

  get token(): string | null {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  }

  hasRole(...roles: Role[]): boolean {
    const u = this.user();
    return !!u && (u.role === 'admin' || roles.includes(u.role));
  }

  /** Called once at startup: restores the session if a token is stored. */
  async restore(): Promise<void> {
    if (!this.token) return;
    try {
      this.user.set(await firstValueFrom(this.api.me()));
    } catch {
      this.clear();
    }
  }

  login(email: string, password: string) {
    return this.api.login({ email, password }).pipe(tap((s) => this.start(s)));
  }

  register(body: { email: string; password: string; fullName?: string; phone?: string }) {
    return this.api.register(body).pipe(tap((s) => this.start(s)));
  }

  /** Re-reads the user (e.g. after passing the qualification test). */
  async refresh(): Promise<void> {
    this.user.set(await firstValueFrom(this.api.me()));
  }

  logout() {
    this.clear();
    void this.router.navigate(['/login']);
  }

  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* storage unavailable */
    }
    this.user.set(null);
  }

  private start(session: Session) {
    try {
      localStorage.setItem(TOKEN_KEY, session.accessToken);
    } catch {
      /* storage unavailable */
    }
    this.user.set(session.user);
  }
}
