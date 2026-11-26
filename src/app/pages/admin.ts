import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { TextareaModule } from 'primeng/textarea';
import { ApiService } from '../core/api.service';
import { errorMessage } from '../core/http';
import { KesPipe } from '../core/kes.pipe';
import type { AdminProject, Payout } from '../core/models';

@Component({
  selector: 'app-admin',
  imports: [DatePipe, FormsModule, ReactiveFormsModule, ButtonModule, InputTextModule, TableModule, TagModule, TextareaModule, KesPipe],
  template: `
    <div class="th-page-head"><h1>Admin</h1><p>Manage projects, tasks and payouts.</p></div>

    <ul class="nav nav-pills mb-3 gap-2">
      <li class="nav-item"><button class="nav-link" [class.active]="tab() === 'projects'" (click)="tab.set('projects')">Projects</button></li>
      <li class="nav-item"><button class="nav-link" [class.active]="tab() === 'payouts'" (click)="tab.set('payouts')">Payouts ({{ payouts().length }})</button></li>
    </ul>

    @if (tab() === 'projects') {
      <div class="row g-3">
        <div class="col-lg-5">
          <div class="th-card">
            <h5 class="mb-3">New project</h5>
            <form [formGroup]="form" (ngSubmit)="createProject()" class="d-grid gap-3">
              <div><label class="th-label">Title</label><input pInputText formControlName="title" /></div>
              <div><label class="th-label">Short description</label><input pInputText formControlName="description" /></div>
              <div><label class="th-label">Instructions for workers</label><textarea pTextarea rows="3" formControlName="instructions"></textarea></div>
              <div class="row g-2">
                <div class="col-6">
                  <label class="th-label">Type</label>
                  <select class="form-select" formControlName="type">
                    <option value="rating">Rating</option>
                    <option value="comparison">Comparison</option>
                    <option value="classification">Classification</option>
                  </select>
                </div>
                <div class="col-6"><label class="th-label">Pay per task (KES)</label><input pInputText type="number" formControlName="payPerTaskKes" /></div>
              </div>
              @if (form.value.type === 'classification') {
                <div><label class="th-label">Labels (comma separated)</label><input pInputText formControlName="labels" placeholder="Complaint, Question, Praise" /></div>
              }
              <p-button type="submit" label="Create project" [disabled]="form.invalid" />
            </form>
          </div>
        </div>

        <div class="col-lg-7">
          @for (p of projects(); track p.id) {
            <div class="th-card mb-3">
              <div class="d-flex justify-content-between flex-wrap gap-2">
                <div>
                  <div class="fw-semibold">{{ p.title }}</div>
                  <div class="muted small">{{ p.type }} · <span class="th-pay">{{ p.payPerTaskKes | kes }}</span> / task</div>
                </div>
                <select class="form-select form-select-sm w-auto" [ngModel]="p.status" (ngModelChange)="setStatus(p, $event)">
                  <option value="draft">Draft</option><option value="active">Active</option><option value="paused">Paused</option>
                </select>
              </div>
              <details class="mt-2">
                <summary class="small fw-semibold">Add tasks</summary>
                <p class="muted small mt-2 mb-1">Paste a JSON array of payloads, e.g. <code>[{{ '{' }}"prompt":"…","response":"…"{{ '}' }}]</code> (comparison projects use <code>responseA</code> and <code>responseB</code>).</p>
                <textarea pTextarea rows="4" [ngModel]="taskText()[p.id] ?? ''" (ngModelChange)="setTaskText(p.id, $event)"></textarea>
                <p-button class="d-block mt-2" label="Add tasks" size="small" [disabled]="!(taskText()[p.id] ?? '').trim()" (onClick)="addTasks(p)" />
              </details>
            </div>
          } @empty {
            <div class="th-card th-empty">No projects yet.</div>
          }
        </div>
      </div>
    } @else {
      <div class="th-card p-0 overflow-hidden">
        @if (payouts().length === 0) {
          <div class="th-empty"><i class="fa-solid fa-circle-check"></i> No pending payouts.</div>
        } @else {
          <p-table [value]="payouts()" responsiveLayout="scroll">
            <ng-template #header><tr><th>Requested</th><th>M-Pesa number</th><th class="text-end">Amount</th><th style="min-width:300px">Action</th></tr></ng-template>
            <ng-template #body let-p>
              <tr>
                <td>{{ p.createdAt | date: 'd MMM, HH:mm' }}</td>
                <td>{{ p.phone }}</td>
                <td class="text-end fw-semibold">{{ p.amountKes | kes }}</td>
                <td>
                  <div class="d-flex gap-2 flex-wrap">
                    <input pInputText style="width:150px" placeholder="M-Pesa receipt" [ngModel]="receipts()[p.id] ?? ''" (ngModelChange)="setReceipt(p.id, $event)" />
                    <p-button label="Mark paid" size="small" severity="success" [disabled]="!(receipts()[p.id] ?? '').trim()" (onClick)="markPaid(p)" />
                    <p-button label="Reject" size="small" severity="danger" [outlined]="true" (onClick)="reject(p)" />
                  </div>
                </td>
              </tr>
            </ng-template>
          </p-table>
        }
      </div>
    }
  `,
})
export class AdminPage {
  private readonly api = inject(ApiService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(MessageService);

  protected readonly tab = signal<'projects' | 'payouts'>('projects');
  protected readonly projects = signal<AdminProject[]>([]);
  protected readonly payouts = signal<Payout[]>([]);
  protected readonly taskText = signal<Record<string, string>>({});
  protected readonly receipts = signal<Record<string, string>>({});

  protected readonly form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    description: ['', Validators.required],
    instructions: ['', Validators.required],
    type: ['rating'],
    payPerTaskKes: [40, [Validators.required, Validators.min(1)]],
    labels: [''],
  });

  constructor() {
    this.loadProjects();
    this.loadPayouts();
  }

  private loadProjects() {
    this.api.adminProjects().subscribe((p) => this.projects.set(p));
  }

  private loadPayouts() {
    this.api.pendingPayouts().subscribe((p) => this.payouts.set(p));
  }

  private fail(e: unknown) {
    this.toast.add({ severity: 'error', summary: 'Failed', detail: errorMessage(e), life: 4000 });
  }

  protected setTaskText(id: string, v: string) {
    this.taskText.update((m) => ({ ...m, [id]: v }));
  }

  protected setReceipt(id: string, v: string) {
    this.receipts.update((m) => ({ ...m, [id]: v.toUpperCase() }));
  }

  protected createProject() {
    const v = this.form.getRawValue();
    const body: Record<string, unknown> = {
      title: v.title,
      description: v.description,
      instructions: v.instructions,
      type: v.type,
      payPerTaskKes: Number(v.payPerTaskKes),
      status: 'draft',
    };
    if (v.type === 'classification') {
      body['labels'] = v.labels.split(',').map((l) => l.trim()).filter(Boolean);
    }
    this.api.createProject(body).subscribe({
      next: () => {
        this.form.reset({ type: 'rating', payPerTaskKes: 40 });
        this.loadProjects();
        this.toast.add({ severity: 'success', summary: 'Project created as draft', life: 2500 });
      },
      error: (e) => this.fail(e),
    });
  }

  protected setStatus(p: AdminProject, status: string) {
    this.api.setProjectStatus(p.id, status).subscribe({
      next: () => this.loadProjects(),
      error: (e) => this.fail(e),
    });
  }

  protected addTasks(p: AdminProject) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(this.taskText()[p.id] ?? '');
    } catch {
      this.toast.add({ severity: 'error', summary: 'That is not valid JSON', life: 3000 });
      return;
    }
    if (!Array.isArray(parsed) || parsed.some((x) => typeof x !== 'object' || x === null)) {
      this.toast.add({ severity: 'error', summary: 'Expected a JSON array of objects', life: 3000 });
      return;
    }
    this.api.addTasks(p.id, (parsed as Record<string, unknown>[]).map((payload) => ({ payload }))).subscribe({
      next: (r) => {
        this.setTaskText(p.id, '');
        this.toast.add({ severity: 'success', summary: `${r.added} tasks added`, life: 2500 });
      },
      error: (e) => this.fail(e),
    });
  }

  protected markPaid(p: Payout) {
    this.api.markPaid(p.id, (this.receipts()[p.id] ?? '').trim()).subscribe({
      next: () => this.loadPayouts(),
      error: (e) => this.fail(e),
    });
  }

  protected reject(p: Payout) {
    const reason = prompt('Reason for rejecting (the worker will see this, and the money returns to their wallet):');
    if (!reason?.trim()) return;
    this.api.rejectPayout(p.id, reason.trim()).subscribe({
      next: () => this.loadPayouts(),
      error: (e) => this.fail(e),
    });
  }
}
