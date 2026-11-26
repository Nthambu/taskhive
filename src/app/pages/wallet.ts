import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { forkJoin } from 'rxjs';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { errorMessage } from '../core/http';
import { KesPipe } from '../core/kes.pipe';
import type { LedgerRow, Payout, WalletSummary } from '../core/models';

const LEDGER_LABEL: Record<string, string> = {
  task_earning: 'Task approved',
  payout: 'Withdrawal',
  payout_reversal: 'Withdrawal returned',
  adjustment: 'Adjustment',
};

@Component({
  selector: 'app-wallet',
  imports: [DatePipe, ReactiveFormsModule, ButtonModule, InputTextModule, TableModule, TagModule, KesPipe],
  template: `
    <div class="th-page-head">
      <h1>Wallet</h1>
      <p>Withdraw to M-Pesa. No fees, ever.</p>
    </div>

    <div class="row g-3">
      <div class="col-lg-6">
        <div class="th-wallet h-100">
          <div class="label">Available to withdraw</div>
          <div class="amount">{{ (wallet()?.balanceKes ?? 0) | kes }}</div>
          <div class="label mt-3">Minimum withdrawal: {{ (wallet()?.minPayoutKes ?? 500) | kes }}</div>
          <div class="label">Pending review: {{ (wallet()?.pendingReviewKes ?? 0) | kes }}</div>
        </div>
      </div>

      <div class="col-lg-6">
        <div class="th-card h-100">
          <h5 class="mb-3"><i class="fa-solid fa-mobile-screen-button me-2 text-success"></i>Withdraw to M-Pesa</h5>
          @if (wallet()?.canWithdraw) {
            <form [formGroup]="form" (ngSubmit)="withdraw()" class="d-grid gap-3">
              <div>
                <label class="th-label" for="amount">Amount (KES)</label>
                <input pInputText id="amount" type="number" inputmode="numeric" formControlName="amount" />
              </div>
              <div>
                <label class="th-label" for="phone">M-Pesa number</label>
                <input pInputText id="phone" formControlName="phone" placeholder="0712 345 678" />
              </div>
              @if (error()) { <div class="th-error">{{ error() }}</div> }
              <p-button type="submit" label="Request withdrawal" icon="pi pi-send" [loading]="busy()" [disabled]="form.invalid" />
            </form>
          } @else {
            <div class="muted">
              You can withdraw once your balance reaches {{ (wallet()?.minPayoutKes ?? 500) | kes }}.
              @if (wallet()) { You need {{ wallet()!.minPayoutKes - wallet()!.balanceKes | kes }} more. }
              Keep completing tasks, there is nothing to pay to unlock this.
            </div>
          }
        </div>
      </div>
    </div>

    <h5 class="mt-4 mb-2">Withdrawals</h5>
    <div class="th-card p-0 overflow-hidden">
      @if (payouts().length === 0) {
        <div class="th-empty">No withdrawals yet.</div>
      } @else {
        <p-table [value]="payouts()" responsiveLayout="scroll">
          <ng-template #header><tr><th>Date</th><th>Number</th><th>Status</th><th class="text-end">Amount</th></tr></ng-template>
          <ng-template #body let-p>
            <tr>
              <td>{{ p.createdAt | date: 'd MMM, HH:mm' }}</td>
              <td>{{ p.phone }}</td>
              <td>
                <p-tag [value]="payoutLabel(p)" [severity]="p.status === 'paid' ? 'success' : p.status === 'rejected' ? 'danger' : 'warn'" />
                @if (p.mpesaReceipt) { <span class="muted small ms-2">{{ p.mpesaReceipt }}</span> }
                @if (p.failureReason) { <div class="th-error">{{ p.failureReason }}</div> }
              </td>
              <td class="text-end">{{ p.amountKes | kes }}</td>
            </tr>
          </ng-template>
        </p-table>
      }
    </div>

    <h5 class="mt-4 mb-2">Activity</h5>
    <div class="th-card p-0 overflow-hidden">
      @if (ledger().length === 0) {
        <div class="th-empty">Approved tasks and withdrawals appear here.</div>
      } @else {
        <p-table [value]="ledger()" [paginator]="ledger().length > 10" [rows]="10" responsiveLayout="scroll">
          <ng-template #header><tr><th>Date</th><th>What</th><th class="text-end">Amount</th></tr></ng-template>
          <ng-template #body let-l>
            <tr>
              <td>{{ l.createdAt | date: 'd MMM, HH:mm' }}</td>
              <td>{{ ledgerLabel(l.type) }}</td>
              <td class="text-end fw-semibold" [class.th-pay]="l.amountKes > 0">{{ l.amountKes > 0 ? '+' : '' }}{{ l.amountKes | kes }}</td>
            </tr>
          </ng-template>
        </p-table>
      }
    </div>
  `,
})
export class WalletPage {
  private readonly api = inject(ApiService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(MessageService);
  private readonly auth = inject(AuthService);

  protected readonly wallet = signal<WalletSummary | null>(null);
  protected readonly ledger = signal<LedgerRow[]>([]);
  protected readonly payouts = signal<Payout[]>([]);
  protected readonly busy = signal(false);
  protected readonly error = signal('');

  protected readonly form = this.fb.nonNullable.group({
    amount: [0, [Validators.required, Validators.min(1)]],
    phone: [this.auth.user()?.phone ?? '', Validators.required],
  });

  protected readonly hasPending = computed(() => this.payouts().some((p) => p.status === 'pending'));

  constructor() {
    this.load();
  }

  private load() {
    forkJoin({ w: this.api.wallet(), l: this.api.ledger(), p: this.api.myPayouts() }).subscribe(({ w, l, p }) => {
      this.wallet.set(w);
      this.ledger.set(l);
      this.payouts.set(p);
      this.form.patchValue({ amount: w.balanceKes });
    });
  }

  protected withdraw() {
    if (this.form.invalid) return;
    this.busy.set(true);
    this.error.set('');
    const { amount, phone } = this.form.getRawValue();
    this.api.requestPayout({ amountKes: Number(amount), phone }).subscribe({
      next: () => {
        this.busy.set(false);
        this.toast.add({ severity: 'success', summary: 'Withdrawal requested', detail: "We'll send it to your M-Pesa shortly.", life: 4000 });
        this.load();
      },
      error: (e) => {
        this.busy.set(false);
        this.error.set(errorMessage(e));
      },
    });
  }

  protected payoutLabel(p: Payout) {
    return p.status === 'paid' ? 'Paid' : p.status === 'rejected' ? 'Returned to wallet' : 'Processing';
  }

  protected ledgerLabel(type: string) {
    return LEDGER_LABEL[type] ?? type;
  }
}
