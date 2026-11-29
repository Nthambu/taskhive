import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { AuthService } from '../core/auth.service';
import { errorMessage } from '../core/http';

const AUTH_STYLES = `
  :host { display:grid; place-items:center; min-height:100vh; padding:1.5rem;
    background: radial-gradient(1200px 500px at 10% -10%, #e0defc 0%, transparent 60%), var(--th-bg); }
  .box { width:100%; max-width:430px; }
  .brand { display:flex; align-items:center; justify-content:center; gap:.6rem; font-weight:800; font-size:1.35rem; color:var(--th-ink); margin-bottom:1.25rem; }
  .logo { width:40px; height:40px; border-radius:12px; background:linear-gradient(135deg,#f59e0b,#fbbf24); color:#14172f; display:grid; place-items:center; }
`;

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, ButtonModule, InputTextModule],
  styles: AUTH_STYLES,
  template: `
    <div class="box">
      <a class="brand" routerLink="/"><span class="logo"><i class="fa-solid fa-hexagon-nodes"></i></span> TaskHive</a>
      <div class="th-card p-4">
        <h1 class="h4 mb-1">Welcome back</h1>
        <p class="muted">Sign in to continue working.</p>
        <form [formGroup]="form" (ngSubmit)="submit()" class="d-grid gap-3">
          <div>
            <label class="th-label" for="email">Email</label>
            <input pInputText id="email" type="email" formControlName="email" autocomplete="email" placeholder="you@example.com" />
          </div>
          <div>
            <label class="th-label" for="password">Password</label>
            <input pInputText id="password" type="password" formControlName="password" autocomplete="current-password" />
          </div>
            <div class="d-flex justify-content-end">
 <a routerLink="/forgot-password">Forgot password?</a>
          </div>
          @if (error()) { <div class="th-error">{{ error() }}</div> }
          <p-button type="submit" label="Sign in" [loading]="busy()" [disabled]="form.invalid" styleClass="w-100" />
        </form>
      </div>
      <p class="text-center mt-3 muted">New here? <a routerLink="/register" class="fw-semibold">Create a free account</a></p>
    </div>
  `,
})
export class LoginPage {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  submit() {
    if (this.form.invalid) return;
    this.busy.set(true);
    this.error.set('');
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: () => void this.router.navigate(['/app/dashboard']),
      error: (e) => {
        this.busy.set(false);
        this.error.set(errorMessage(e));
      },
    });
  }
}

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, ButtonModule, InputTextModule],
  styles: AUTH_STYLES,
  template: `
    <div class="box">
      <a class="brand" routerLink="/"><span class="logo"><i class="fa-solid fa-hexagon-nodes"></i></span> TaskHive</a>
      <div class="th-card p-4">
        <h1 class="h4 mb-1">Create your free account</h1>
        <p class="muted">No payment needed. Ever.</p>
        <form [formGroup]="form" (ngSubmit)="submit()" class="d-grid gap-3">
          <div>
            <label class="th-label" for="fullName">Full name</label>
            <input pInputText id="fullName" formControlName="fullName" autocomplete="name" placeholder="Jane Wanjiru" />
          </div>
          <div>
            <label class="th-label" for="email">Email</label>
            <input pInputText id="email" type="email" formControlName="email" autocomplete="email" placeholder="you@example.com" />
            @if (form.controls.email.touched && form.controls.email.invalid) { <div class="th-error">Enter a valid email</div> }
          </div>
          <div>
            <label class="th-label" for="phone">M-Pesa number <span class="muted fw-normal">(optional, add later)</span></label>
            <input pInputText id="phone" formControlName="phone" autocomplete="tel" placeholder="0712 345 678" />
          </div>
          <div>
            <label class="th-label" for="password">Password</label>
            <input pInputText id="password" type="password" formControlName="password" autocomplete="new-password" placeholder="At least 8 characters" />
            @if (form.controls.password.touched && form.controls.password.invalid) { <div class="th-error">Use at least 8 characters</div> }
          </div>
          @if (error()) { <div class="th-error">{{ error() }}</div> }
          <p-button type="submit" label="Create account" [loading]="busy()" [disabled]="form.invalid" styleClass="w-100" />
        </form>
      </div>
      <p class="text-center mt-3 muted">Already registered? <a routerLink="/login" class="fw-semibold">Sign in</a></p>
    </div>
  `,
})
export class RegisterPage {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly form = this.fb.nonNullable.group({
    fullName: [''],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  submit() {
    if (this.form.invalid) return;
    this.busy.set(true);
    this.error.set('');
    const v = this.form.getRawValue();
    this.auth
      .register({
        email: v.email,
        password: v.password,
        fullName: v.fullName.trim() || undefined,
        phone: v.phone.trim() || undefined,
      })
      .subscribe({
        next: () => void this.router.navigate(['/app/qualification']),
        error: (e) => {
          this.busy.set(false);
          this.error.set(errorMessage(e));
        },
      });
  }
}
