import { Component, DestroyRef, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { RadioButtonModule } from 'primeng/radiobutton';
import { RatingModule } from 'primeng/rating';
import { TextareaModule } from 'primeng/textarea';
import { ApiService } from '../core/api.service';
import { errorMessage } from '../core/http';
import { KesPipe } from '../core/kes.pipe';
import type { ClaimedTask } from '../core/models';

@Component({
  selector: 'app-work',
  imports: [FormsModule, RouterLink, ButtonModule, RadioButtonModule, RatingModule, TextareaModule, KesPipe],
  template: `
    <div class="th-page-head d-flex justify-content-between align-items-start flex-wrap gap-2">
      <div>
        <h1>{{ claimed()?.project?.title ?? 'Task' }}</h1>
        <p>Read the instructions, then submit your answer.</p>
      </div>
      <a routerLink="/app/jobs" class="btn btn-outline-secondary btn-sm"><i class="fa-solid fa-arrow-left me-1"></i> All jobs</a>
    </div>

    @if (loading()) {
      <div class="th-card th-empty"><i class="fa-solid fa-spinner fa-spin"></i> Getting your task…</div>
    } @else if (error()) {
      <div class="th-card th-empty"><i class="fa-solid fa-triangle-exclamation"></i>{{ error() }}</div>
    } @else if (!claimed()?.task) {
      <div class="th-card th-empty">
        <i class="fa-solid fa-circle-check"></i>
        <h5>{{ done() > 0 ? 'Great work!' : 'Nothing to do right now' }}</h5>
        <p>{{ done() > 0 ? 'You submitted ' + done() + ' task(s) this session. A reviewer will check them soon.' : 'There are no tasks available in this project at the moment.' }}</p>
        <a routerLink="/app/jobs" class="btn btn-primary">Back to jobs</a>
      </div>
    } @else {
      @let c = claimed()!;
      @let p = c.task!.payload;
      <div class="row g-3">
        <div class="col-lg-7">
          <div class="th-card mb-3">
            <div class="th-card-title">Instructions</div>
            <div>{{ c.project!.instructions }}</div>
          </div>
          <div class="th-card">
            @if (p.prompt) { <div class="th-quote mb-3"><div class="who">Prompt</div>{{ p.prompt }}</div> }
            @if (c.project!.type === 'comparison') {
              <div class="th-quote mb-3"><div class="who">Response A</div>{{ p.responseA }}</div>
              <div class="th-quote"><div class="who">Response B</div>{{ p.responseB }}</div>
            } @else if (p.response) {
              <div class="th-quote"><div class="who">AI response</div>{{ p.response }}</div>
            }
          </div>
        </div>

        <div class="col-lg-5">
          <div class="th-card">
            <div class="d-flex justify-content-between mb-3">
              <div class="th-card-title mb-0">Your answer</div>
              <span class="th-pay">{{ c.project!.payPerTaskKes | kes }}</span>
            </div>

            @switch (c.project!.type) {
              @case ('rating') {
                <label class="th-label">Quality (1 = poor, 5 = excellent)</label>
                <p-rating [(ngModel)]="rating" [stars]="5" />
              }
              @case ('comparison') {
                <label class="th-label">Which response is better?</label>
                <div class="d-grid gap-2">
                  @for (opt of ['A', 'B', 'Tie']; track opt) {
                    <label class="d-flex gap-2 align-items-center" style="cursor:pointer">
                      <p-radiobutton name="pick" [value]="opt" [(ngModel)]="pick" /> {{ opt === 'Tie' ? 'They are equal' : 'Response ' + opt }}
                    </label>
                  }
                </div>
              }
              @case ('classification') {
                <label class="th-label">Choose a label</label>
                <div class="d-grid gap-2">
                  @for (l of c.project!.labels ?? []; track l) {
                    <label class="d-flex gap-2 align-items-center" style="cursor:pointer">
                      <p-radiobutton name="label" [value]="l" [(ngModel)]="pick" /> {{ l }}
                    </label>
                  }
                </div>
              }
            }

            <label class="th-label mt-3" for="reason">Explain your choice</label>
            <textarea pTextarea id="reason" rows="4" [(ngModel)]="reason" placeholder="One or two clear sentences"></textarea>

            @if (submitError()) { <div class="th-error">{{ submitError() }}</div> }
            <p-button class="d-block mt-3" label="Submit and get next" icon="pi pi-check" styleClass="w-100"
              [loading]="submitting()" [disabled]="!canSubmit()" (onClick)="submit()" />
            <div class="muted small mt-2"><i class="fa-regular fa-clock me-1"></i> This task is held for you for 30 minutes.</div>
          </div>
        </div>
      </div>
    }
  `,
})
export class WorkPage {
  /** Bound from the route parameter `:id`. */
  readonly id = input.required<string>();

  private readonly api = inject(ApiService);
  private readonly toast = inject(MessageService);

  protected readonly claimed = signal<ClaimedTask | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly submitting = signal(false);
  protected readonly submitError = signal('');
  protected readonly done = signal(0);

  protected readonly rating = signal(0);
  protected readonly pick = signal('');
  protected readonly reason = signal('');
  private startedAt = Date.now();

  protected readonly canSubmit = computed(() => {
    if (this.submitting() || !this.reason().trim()) return false;
    return this.claimed()?.project?.type === 'rating' ? this.rating() >= 1 : !!this.pick();
  });

  constructor() {
    // Route inputs are available once construction has finished.
    queueMicrotask(() => this.next());
    inject(DestroyRef).onDestroy(() => (this.startedAt = 0));
  }

  private next() {
    this.loading.set(true);
    this.api.nextTask(this.id()).subscribe({
      next: (c) => {
        this.claimed.set(c);
        this.rating.set(0);
        this.pick.set('');
        this.reason.set('');
        this.startedAt = Date.now();
        this.loading.set(false);
      },
      error: (e) => {
        this.error.set(errorMessage(e));
        this.loading.set(false);
      },
    });
  }

  protected submit() {
    const c = this.claimed();
    if (!c?.task || !c.project) return;
    const answer: Record<string, unknown> =
      c.project.type === 'rating'
        ? { rating: this.rating(), reason: this.reason().trim() }
        : c.project.type === 'comparison'
          ? { preferred: this.pick(), reason: this.reason().trim() }
          : { label: this.pick(), reason: this.reason().trim() };

    this.submitting.set(true);
    this.submitError.set('');
    this.api
      .submitTask({
        taskId: c.task.id,
        answer,
        timeSpentSec: Math.round((Date.now() - this.startedAt) / 1000),
      })
      .subscribe({
        next: () => {
          this.submitting.set(false);
          this.done.update((n) => n + 1);
          this.toast.add({ severity: 'success', summary: 'Submitted', detail: 'Sent for review.', life: 2500 });
          this.next();
        },
        error: (e) => {
          this.submitting.set(false);
          this.submitError.set(errorMessage(e));
        },
      });
  }
}
