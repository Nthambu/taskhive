import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ProgressBarModule } from 'primeng/progressbar';
import { forkJoin } from 'rxjs';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { KesPipe } from '../core/kes.pipe';
import type { SubmissionRow, WalletSummary } from '../core/models';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, ButtonModule, ProgressBarModule, KesPipe],
  template: `
    <div class="th-page-head">
      <h1>Hi {{ firstName() }} 👋</h1>
      <p>Here's where you stand today.</p>
    </div>

    <div class="row g-3">
      <div class="col-lg-7">
        <div class="th-wallet h-100">
          <div class="d-flex justify-content-between align-items-start">
            <div>
              <div class="label"><i class="fa-solid fa-wallet me-1"></i> Available to withdraw</div>
              <div class="amount">{{ (wallet()?.balanceKes ?? 0) | kes }}</div>
            </div>
            <p-button label="Withdraw" icon="pi pi-arrow-up-right" severity="contrast" routerLink="/app/wallet" />
          </div>
          @if (wallet(); as w) {
            <div class="mt-4">
              <div class="d-flex justify-content-between label mb-1">
                <span>Minimum withdrawal {{ w.minPayoutKes | kes }}</span>
                <span>{{ progress() }}%</span>
              </div>
              <p-progressbar [value]="progress()" [showValue]="false" [style]="{ height: '8px' }" />
              <div class="label mt-2">
                @if (w.canWithdraw) { You can withdraw now. No fees. }
                @else { {{ w.minPayoutKes - w.balanceKes | kes }} more to reach the minimum. }
              </div>
            </div>
          }
        </div>
      </div>
      <div class="col-lg-5">
        <div class="row g-3">
          <div class="col-6 col-lg-12">
            <div class="th-card"><div class="th-card-title">Total earned</div><div class="th-stat th-pay">{{ (wallet()?.totalEarnedKes ?? 0) | kes }}</div></div>
          </div>
          <div class="col-6 col-lg-6">
            <div class="th-card"><div class="th-card-title">Approved</div><div class="th-stat">{{ approved() }}</div></div>
          </div>
          <div class="col-6 col-lg-6">
            <div class="th-card"><div class="th-card-title">In review</div><div class="th-stat">{{ pending() }}</div><div class="muted small">{{ (wallet()?.pendingReviewKes ?? 0) | kes }} pending</div></div>
          </div>
        </div>
      </div>
    </div>

    <div class="th-card mt-3 d-flex flex-wrap align-items-center justify-content-between gap-3">
      @if (user()?.role === 'worker' && !user()?.qualified) {
        <div>
          <h5 class="mb-1">Take the free qualification test</h5>
          <div class="muted">It unlocks paid projects. It costs nothing and you can retry tomorrow if needed.</div>
        </div>
        <p-button label="Start the test" icon="pi pi-arrow-right" iconPos="right" routerLink="/app/qualification" />
      } @else {
        <div>
          <h5 class="mb-1">Ready for your next task?</h5>
          <div class="muted">Browse projects and see the pay for each task before you start.</div>
        </div>
        <p-button label="Browse jobs" icon="pi pi-arrow-right" iconPos="right" routerLink="/app/jobs" />
      }
    </div>
  `,
})
export class DashboardPage {
  private readonly api = inject(ApiService);
  protected readonly user = inject(AuthService).user;

  protected readonly wallet = signal<WalletSummary | null>(null);
  private readonly subs = signal<SubmissionRow[]>([]);

  protected readonly firstName = computed(() => {
    const u = this.user();
    return (u?.fullName || u?.email || '').split(/[\s@]/)[0];
  });
  protected readonly approved = computed(() => this.subs().filter((s) => s.status === 'approved').length);
  protected readonly pending = computed(() => this.subs().filter((s) => s.status === 'pending').length);
  protected readonly progress = computed(() => {
    const w = this.wallet();
    return w ? Math.min(100, Math.floor((w.balanceKes / w.minPayoutKes) * 100)) : 0;
  });

  constructor() {
    forkJoin({ wallet: this.api.wallet(), subs: this.api.mySubmissions() }).subscribe(({ wallet, subs }) => {
      this.wallet.set(wallet);
      this.subs.set(subs);
    });
  }
}
