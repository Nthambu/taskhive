import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { errorMessage } from '../core/http';
import { KesPipe } from '../core/kes.pipe';
import type { ProjectSummary } from '../core/models';

const TYPE_LABEL: Record<string, { label: string; icon: string }> = {
  rating: { label: 'Rate answers', icon: 'fa-solid fa-star-half-stroke' },
  comparison: { label: 'Compare answers', icon: 'fa-solid fa-code-compare' },
  classification: { label: 'Label text', icon: 'fa-solid fa-tags' },
};

@Component({
  selector: 'app-jobs',
  imports: [RouterLink, ButtonModule, KesPipe],
  template: `
    <div class="th-page-head">
      <h1>Jobs</h1>
      <p>Pay per task is shown up front. Pick a project and start working.</p>
    </div>

    @if (blocked()) {
      <div class="th-card th-empty">
        <i class="fa-solid fa-lock"></i>
        <h5>Pass the free test to unlock jobs</h5>
        <p>{{ blocked() }}</p>
        <p-button label="Take the test" routerLink="/app/qualification" />
      </div>
    } @else if (projects(); as list) {
      @if (list.length === 0) {
        <div class="th-card th-empty"><i class="fa-solid fa-inbox"></i> No projects are open right now. Check back soon.</div>
      }
      <div class="row g-3">
        @for (p of list; track p.id) {
          <div class="col-md-6 col-xl-4">
            <div class="th-card h-100 d-flex flex-column">
              <div class="d-flex justify-content-between align-items-start mb-2">
                <span class="th-chip"><i [class]="meta(p.type).icon"></i> {{ meta(p.type).label }}</span>
                <span class="th-pay fs-5">{{ p.payPerTaskKes | kes }}<span class="muted fs-6 fw-normal"> / task</span></span>
              </div>
              <h5>{{ p.title }}</h5>
              <p class="muted flex-grow-1">{{ p.description }}</p>
              <div class="d-flex justify-content-between align-items-center">
                <span class="muted small">{{ p.availableTasks }} task{{ p.availableTasks === 1 ? '' : 's' }} available</span>
                <p-button label="Start" icon="pi pi-play" size="small" [disabled]="p.availableTasks === 0" [routerLink]="['/app/jobs', p.id, 'work']" />
              </div>
            </div>
          </div>
        }
      </div>
    } @else {
      <div class="th-card th-empty"><i class="fa-solid fa-spinner fa-spin"></i> Loading projects…</div>
    }
  `,
})
export class JobsPage {
  private readonly api = inject(ApiService);
  protected readonly projects = signal<ProjectSummary[] | null>(null);
  protected readonly blocked = signal('');

  constructor() {
    const user = inject(AuthService).user();
    if (user && !user.qualified) {
      this.blocked.set('Projects open up once you pass the qualification test. It is free.');
      return;
    }
    this.api.projects().subscribe({
      next: (p) => this.projects.set(p),
      error: (e) => this.blocked.set(errorMessage(e)),
    });
  }

  protected meta(type: string) {
    return TYPE_LABEL[type] ?? TYPE_LABEL['rating'];
  }
}
