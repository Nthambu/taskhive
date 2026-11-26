import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ProgressBarModule } from 'primeng/progressbar';
import { RadioButtonModule } from 'primeng/radiobutton';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { errorMessage } from '../core/http';
import type { AttemptResult, QualificationTest } from '../core/models';

@Component({
  selector: 'app-qualification',
  imports: [FormsModule, RouterLink, ButtonModule, ProgressBarModule, RadioButtonModule],
  template: `
    <div class="th-page-head">
      <h1>Qualification test</h1>
      <p>Free, untimed, and you can take it again tomorrow if you need to.</p>
    </div>

    @if (alreadyQualified()) {
      <div class="th-card th-empty">
        <i class="fa-solid fa-circle-check"></i>
        <h5>You're qualified</h5>
        <p>You can work on any available project.</p>
        <p-button label="Browse jobs" routerLink="/app/jobs" />
      </div>
    } @else if (result(); as r) {
      <div class="th-card th-empty">
        @if (r.passed) {
          <i class="fa-solid fa-party-horn"></i>
          <h5>You passed! 🎉</h5>
          <p>You scored {{ r.correct }} out of {{ r.total }}. Paid projects are now unlocked.</p>
          <p-button label="Browse jobs" routerLink="/app/jobs" />
        } @else {
          <i class="fa-solid fa-rotate-right"></i>
          <h5>Not this time</h5>
          <p>You scored {{ r.correct }} out of {{ r.total }}. You need {{ passPercent() }}% to pass.
            @if ((r.attemptsLeftToday ?? 0) > 0) { You have {{ r.attemptsLeftToday }} attempt(s) left today. }
            @else { Try again tomorrow. }
          </p>
          @if ((r.attemptsLeftToday ?? 0) > 0) { <p-button label="Try again" (onClick)="retry()" /> }
        }
      </div>
    } @else if (test(); as t) {
      <div class="th-card mb-3">
        <div class="d-flex justify-content-between small muted mb-1">
          <span>{{ answered() }} of {{ t.questions.length }} answered</span>
          <span>Pass mark {{ passPercent() }}%</span>
        </div>
        <p-progressbar [value]="(answered() / t.questions.length) * 100" [showValue]="false" [style]="{ height: '8px' }" />
      </div>

      @for (q of t.questions; track q.id; let i = $index) {
        <div class="th-card mb-3">
          <div class="th-chip mb-2">{{ q.skill }}</div>
          <div class="fw-semibold mb-3">{{ i + 1 }}. {{ q.prompt }}</div>
          <div class="d-grid gap-2">
            @for (opt of q.options; track $index; let j = $index) {
              <label class="d-flex align-items-center gap-2" style="cursor:pointer">
                <p-radiobutton [name]="q.id" [value]="j" [ngModel]="choices()[q.id]" (ngModelChange)="choose(q.id, $event)" [inputId]="q.id + '-' + j" />
                <span>{{ opt }}</span>
              </label>
            }
          </div>
        </div>
      }

      @if (error()) { <div class="th-error mb-2">{{ error() }}</div> }
      <p-button label="Submit answers" [loading]="busy()" [disabled]="answered() < t.questions.length" (onClick)="submit()" />
    } @else {
      <div class="th-card th-empty"><i class="fa-solid fa-spinner fa-spin"></i> Loading the test…</div>
    }
  `,
})
export class QualificationPage {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly test = signal<QualificationTest | null>(null);
  protected readonly choices = signal<Record<string, number>>({});
  protected readonly result = signal<AttemptResult | null>(null);
  protected readonly busy = signal(false);
  protected readonly error = signal('');

  protected readonly alreadyQualified = computed(() => this.auth.user()?.qualified === true && !this.result());
  protected readonly answered = computed(() => Object.keys(this.choices()).length);
  protected readonly passPercent = computed(() => Math.round((this.test()?.passMark ?? 0.75) * 100));

  constructor() {
    if (this.auth.user()?.role !== 'worker' && this.auth.user()?.qualified) return;
    this.load();
  }

  private load() {
    this.api.qualificationTest().subscribe((t) => this.test.set(t));
  }

  choose(id: string, value: number) {
    this.choices.update((c) => ({ ...c, [id]: value }));
  }

  retry() {
    this.result.set(null);
    this.choices.set({});
  }

  submit() {
    const t = this.test();
    if (!t) return;
    this.busy.set(true);
    this.error.set('');
    const answers = t.questions.map((q) => ({ questionId: q.id, choice: this.choices()[q.id] }));
    this.api.submitQualification(answers).subscribe({
      next: async (r) => {
        this.busy.set(false);
        if (r.passed) await this.auth.refresh();
        this.result.set(r);
      },
      error: (e) => {
        this.busy.set(false);
        this.error.set(errorMessage(e));
      },
    });
  }
}
