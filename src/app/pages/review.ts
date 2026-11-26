import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ApiService } from '../core/api.service';
import { errorMessage } from '../core/http';
import { KesPipe } from '../core/kes.pipe';
import type { ReviewItem } from '../core/models';

@Component({
  selector: 'app-review',
  imports: [FormsModule, ButtonModule, InputTextModule, KesPipe],
  template: `
    <div class="th-page-head">
      <h1>Review queue</h1>
      <p>Approve good work and give clear feedback on the rest. Flagged items (answered very quickly) come first.</p>
    </div>

    @if (loaded() && items().length === 0) {
      <div class="th-card th-empty"><i class="fa-solid fa-circle-check"></i> The queue is empty. Nice work.</div>
    }

    @for (it of items(); track it.id) {
      <div class="th-card mb-3">
        <div class="d-flex flex-wrap justify-content-between gap-2 mb-2">
          <div>
            <span class="fw-semibold">{{ it.project.title }}</span>
            @if (it.flagged) { <span class="th-chip red ms-2"><i class="fa-solid fa-flag"></i> Very fast ({{ it.timeSpentSec }}s)</span> }
            @else { <span class="muted small ms-2">{{ it.timeSpentSec }}s</span> }
          </div>
          <span class="th-pay">{{ it.payoutKes | kes }}</span>
        </div>
        <div class="muted small mb-2">{{ it.project.instructions }}</div>

        <div class="row g-3">
          <div class="col-lg-7">
            @if (it.task?.prompt) { <div class="th-quote mb-2"><div class="who">Prompt</div>{{ it.task!.prompt }}</div> }
            @if (it.task?.response) { <div class="th-quote"><div class="who">AI response</div>{{ it.task!.response }}</div> }
            @if (it.task?.responseA) {
              <div class="th-quote mb-2"><div class="who">Response A</div>{{ it.task!.responseA }}</div>
              <div class="th-quote"><div class="who">Response B</div>{{ it.task!.responseB }}</div>
            }
          </div>
          <div class="col-lg-5">
            <div class="th-quote" style="border-left-color: var(--th-amber)">
              <div class="who">Worker's answer</div>
              @for (e of entries(it.answer); track e[0]) {
                <div><strong class="text-capitalize">{{ e[0] }}:</strong> {{ e[1] }}</div>
              }
            </div>
          </div>
        </div>

        <div class="d-flex flex-wrap gap-2 align-items-center mt-3">
          <input pInputText class="flex-grow-1" style="min-width:200px" placeholder="Feedback (required to reject)" [ngModel]="notes()[it.id] ?? ''" (ngModelChange)="setNote(it.id, $event)" />
          <p-button label="Approve" icon="pi pi-check" severity="success" [disabled]="busy() === it.id" (onClick)="decide(it, true)" />
          <p-button label="Reject" icon="pi pi-times" severity="danger" [outlined]="true" [disabled]="busy() === it.id || !(notes()[it.id] ?? '').trim()" (onClick)="decide(it, false)" />
        </div>
      </div>
    }
  `,
})
export class ReviewPage {
  private readonly api = inject(ApiService);
  private readonly toast = inject(MessageService);

  protected readonly items = signal<ReviewItem[]>([]);
  protected readonly loaded = signal(false);
  protected readonly notes = signal<Record<string, string>>({});
  protected readonly busy = signal('');

  constructor() {
    this.api.reviewQueue().subscribe((q) => {
      this.items.set(q);
      this.loaded.set(true);
    });
  }

  protected entries(answer: Record<string, unknown>): [string, unknown][] {
    return Object.entries(answer);
  }

  protected setNote(id: string, value: string) {
    this.notes.update((n) => ({ ...n, [id]: value }));
  }

  protected decide(it: ReviewItem, approve: boolean) {
    this.busy.set(it.id);
    this.api.review(it.id, { approve, note: this.notes()[it.id]?.trim() || undefined }).subscribe({
      next: () => {
        this.busy.set('');
        this.items.update((l) => l.filter((x) => x.id !== it.id));
        this.toast.add({ severity: approve ? 'success' : 'info', summary: approve ? 'Approved' : 'Rejected', life: 2000 });
      },
      error: (e) => {
        this.busy.set('');
        this.toast.add({ severity: 'error', summary: 'Could not save', detail: errorMessage(e), life: 4000 });
      },
    });
  }
}
