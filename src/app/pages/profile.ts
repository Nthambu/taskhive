import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-profile',
  imports: [DatePipe, RouterLink],
  template: `
    <div class="th-page-head"><h1>Profile</h1><p>Your account details.</p></div>
    @if (user(); as u) {
      <div class="th-card" style="max-width: 560px">
        <dl class="row mb-0">
          <dt class="col-sm-4 muted fw-semibold">Name</dt><dd class="col-sm-8">{{ u.fullName || '—' }}</dd>
          <dt class="col-sm-4 muted fw-semibold">Email</dt><dd class="col-sm-8">{{ u.email }}</dd>
          <dt class="col-sm-4 muted fw-semibold">M-Pesa number</dt><dd class="col-sm-8">{{ u.phone || 'Not added yet' }}</dd>
          <dt class="col-sm-4 muted fw-semibold">Role</dt><dd class="col-sm-8 text-capitalize">{{ u.role }}</dd>
          <dt class="col-sm-4 muted fw-semibold">Qualification</dt>
          <dd class="col-sm-8">
            @if (u.qualified) { <span class="th-chip green"><i class="fa-solid fa-circle-check"></i> Qualified</span> }
            @else { <a routerLink="/app/qualification" class="th-chip amber">Take the free test</a> }
          </dd>
          <dt class="col-sm-4 muted fw-semibold">Joined</dt><dd class="col-sm-8">{{ u.createdAt | date: 'd MMM y' }}</dd>
        </dl>
      </div>
    }
  `,
})
export class ProfilePage {
  protected readonly user = inject(AuthService).user;
}
