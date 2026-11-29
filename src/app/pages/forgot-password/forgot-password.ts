import { Component, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';

const AUTH_STYLES = `
  :host { display:grid; place-items:center; min-height:100vh; padding:1.5rem;
    background: radial-gradient(1200px 500px at 10% -10%, #e0defc 0%, transparent 60%), var(--th-bg); }
  .box { width:100%; max-width:430px; }
  .brand { display:flex; align-items:center; justify-content:center; gap:.6rem; font-weight:800; font-size:1.35rem; color:var(--th-ink); margin-bottom:1.25rem; }
  .logo { width:40px; height:40px; border-radius:12px; background:linear-gradient(135deg,#f59e0b,#fbbf24); color:#14172f; display:grid; place-items:center; }
`;

@Component({
  imports: [ReactiveFormsModule, RouterLink, ButtonModule, InputTextModule],
  selector: 'app-forgot-password',
  styles: AUTH_STYLES,
  template: `
    <div class="box">
      <a class="brand" routerLink="/"><span class="logo"><i class="fa-solid fa-hexagon-nodes"></i></span> TaskHive</a>
      <div class="th-card p-4">
        <h1 class="h4 mb-1">Reset your password</h1>
        <p class="muted">We'll send a one-time code to your email.</p>
        <form [formGroup]="forgotPasswordform" (ngSubmit)="sendOtp()" class="d-grid gap-3">
          <div>
            <label class="th-label" for="email">Email</label>
            <input pInputText id="email" type="email" formControlName="email" autocomplete="email" placeholder="you@example.com" />
          </div>
          @if (otpSent()) {
            <div>
              <label class="th-label" for="otp">One-time code</label>
              <input pInputText id="otp" formControlName="otp" placeholder="Enter code" />
            </div>
            <div>
              <label class="th-label" for="password">New password</label>
              <input pInputText id="password" type="password" formControlName="password" autocomplete="new-password" />
            </div>
            <div>
              <label class="th-label" for="confirm_password">Confirm password</label>
              <input pInputText id="confirm_password" type="password" formControlName="confirmPassword" autocomplete="new-password" />
            </div>
          }
          <div class="d-flex justify-content-end">
            <a routerLink="/login">Remembered your password?</a>
          </div>
          @if (!otpSent()) {
            <p-button type="submit" label="Send OTP" [loading]="loading" [disabled]="forgotPasswordform.controls['email'].invalid" styleClass="w-100" />
          } @else {
            <p-button type="button" label="Update Password" [loading]="loading" [disabled]="forgotPasswordform.invalid" styleClass="w-100" (onClick)="updatePassword()" />
          }
        </form>
      </div>
    </div>
  `,
})
export class ForgotPassword implements OnInit {
  forgotPasswordform!: FormGroup;
  loading = false;
  readonly otpSent = signal(false);

  constructor(private readonly fb: FormBuilder) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  initializeForm(): void {
    this.forgotPasswordform = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
      confirmPassword: ['', Validators.required],
      otp: [null, Validators.required],
    });
  }

  sendOtp(): void {
    this.otpSent.set(true);
  }

  updatePassword(): void {}
}
