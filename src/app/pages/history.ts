import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ApiService } from '../core/api.service';
import { KesPipe } from '../core/kes.pipe';
import type { SubmissionRow, SubmissionStatus } from '../core/models';

type Filter = 'all' | SubmissionStatus;

@Component({
  selector: 'app-history',
  imports: [DatePipe, TableModule, TagModule, KesPipe],
  template: `
    <div class="th-page-head">
      <h1>History</h1>
      <p>Every task you've submitted and what happened to it.</p>
    </div>

    <div class="d-flex flex-wrap gap-2 mb-3">
      @for (f of filters; track f.key) {
        <button class="btn btn-sm" [class.btn-primary]="filter() === f.key" [class.btn-outline-secondary]="filter() !== f.key" (click)="filter.set(f.key)">
          {{ f.label }} ({{ count(f.key) }})
        </button>
      }
    </div>

    <div class="th-card p-0 overflow-hidden">
      @if (loaded() && visible().length === 0) {
        <div class="th-empty"><i class="fa-solid fa-inbox"></i> Nothing here yet. Complete a task and it will show up.</div>
      } @else {
        <p-table [value]="visible()" [paginator]="visible().length > 10" [rows]="10" responsiveLayout="scroll">
          <ng-template #header>
            <tr><th>Project</th><th>Submitted</th><th>Status</th><th class="text-end">Pay</th></tr>
          </ng-template>
          <ng-template #body let-row>
            <tr>
              <td>
                {{ row.projectTitle }}
                @if (row.reviewNote) { <div class="th-error">Feedback: {{ row.reviewNote }}</div> }
              </td>
              <td>{{ row.createdAt | date: 'd MMM, HH:mm' }}</td>
              <td><p-tag [value]="label(row.status)" [severity]="severity(row.status)" /></td>
              <td class="text-end" [class.th-pay]="row.status === 'approved'">{{ row.payoutKes | kes }}</td>
            </tr>
          </ng-template>
        </p-table>
      }
    </div>
  `,
})
export class HistoryPage {
  private readonly api = inject(ApiService);
  protected readonly rows = signal<SubmissionRow[]>([]);
  protected readonly loaded = signal(false);
  protected readonly filter = signal<Filter>('all');

  protected readonly filters: { key: Filter; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'pending', label: 'In review' },
    { key: 'approved', label: 'Approved' },
    { key: 'rejected', label: 'Rejected' },
  ];

  protected readonly visible = computed(() =>
    this.filter() === 'all' ? this.rows() : this.rows().filter((r) => r.status === this.filter()),
  );

  constructor() {
    this.api.mySubmissions().subscribe((r) => {
      this.rows.set(r);
      this.loaded.set(true);
    });
  }

  protected count(key: Filter) {
    return key === 'all' ? this.rows().length : this.rows().filter((r) => r.status === key).length;
  }

  protected label(s: SubmissionStatus) {
    return s === 'pending' ? 'In review' : s === 'approved' ? 'Approved' : 'Rejected';
  }

  protected severity(s: SubmissionStatus): 'warn' | 'success' | 'danger' {
    return s === 'pending' ? 'warn' : s === 'approved' ? 'success' : 'danger';
  }
}
