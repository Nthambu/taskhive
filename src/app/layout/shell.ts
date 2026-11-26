import { Component, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { filter } from 'rxjs';
import { AuthService } from '../core/auth.service';

interface NavItem {
  label: string;
  icon: string;
  path: string;
  show: () => boolean;
}

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ButtonModule],
  styles: `
    :host { display: block; min-height: 100vh; }
    .side {
      position: fixed; inset: 0 auto 0 0; width: 260px; z-index: 1040;
      background: #12143a; color: #cfd2f5; display: flex; flex-direction: column;
      padding: 1.25rem 1rem; transition: transform .2s ease;
    }
    .brand { display: flex; align-items: center; gap: .65rem; color: #fff; font-weight: 800; font-size: 1.2rem; padding: .25rem .5rem 1.25rem; }
    .brand .logo { width: 38px; height: 38px; border-radius: 11px; background: linear-gradient(135deg,#f59e0b,#fbbf24); color:#14172f; display:grid; place-items:center; font-size:1.05rem; }
    nav a { display: flex; align-items: center; gap: .8rem; padding: .7rem .85rem; border-radius: 12px; color: #cfd2f5; font-weight: 500; margin-bottom: .2rem; }
    nav a i { width: 1.2rem; text-align: center; }
    nav a:hover { background: rgba(255,255,255,.07); color: #fff; }
    nav a.active { background: #4f46e5; color: #fff; box-shadow: 0 6px 18px rgba(79,70,229,.45); }
    .side-foot { margin-top: auto; font-size: .78rem; opacity: .65; padding: .5rem; }
    .main { margin-left: 260px; min-height: 100vh; }
    .topbar { display: flex; align-items: center; gap: .75rem; padding: 1rem 1.5rem; background: var(--th-surface); border-bottom: 1px solid var(--th-line); position: sticky; top: 0; z-index: 1030; }
    .content { padding: 1.5rem; max-width: 1180px; margin: 0 auto; }
    .menu-btn { display: none; }
    .scrim { display: none; }
    @media (max-width: 991.98px) {
      .side { transform: translateX(-100%); }
      .side.open { transform: none; }
      .main { margin-left: 0; }
      .menu-btn { display: inline-flex; }
      .scrim.open { display: block; position: fixed; inset: 0; background: rgba(10,12,35,.5); z-index: 1035; }
      .content { padding: 1rem; }
    }
  `,
  template: `
    <aside class="side" [class.open]="navOpen()">
      <a class="brand" routerLink="/app/dashboard">
        <span class="logo"><i class="fa-solid fa-hexagon-nodes"></i></span> TaskHive
      </a>
      <nav>
        @for (item of items(); track item.path) {
          <a [routerLink]="item.path" routerLinkActive="active">
            <i [class]="item.icon"></i> {{ item.label }}
          </a>
        }
      </nav>
      <div class="side-foot">
        <i class="fa-solid fa-shield-heart me-1"></i> Free to join. No fees to work or withdraw.
      </div>
    </aside>
    <div class="scrim" [class.open]="navOpen()" (click)="navOpen.set(false)"></div>

    <div class="main">
      <header class="topbar">
        <button class="btn btn-light menu-btn" aria-label="Open menu" (click)="navOpen.set(true)">
          <i class="fa-solid fa-bars"></i>
        </button>
        <div class="flex-grow-1">
          <div class="fw-semibold">{{ user()?.fullName || user()?.email }}</div>
          <div class="muted small text-capitalize">{{ user()?.role }}</div>
        </div>
        @if (user()?.role === 'worker' && !user()?.qualified) {
          <a routerLink="/app/qualification" class="th-chip amber d-none d-sm-inline-flex">
            <i class="fa-solid fa-clipboard-check"></i> Take the free test
          </a>
        }
        <p-button label="Sign out" icon="pi pi-sign-out" severity="secondary" [outlined]="true" size="small" (onClick)="auth.logout()" />
      </header>
      <main class="content">
        <router-outlet />
      </main>
    </div>
  `,
})
export class Shell {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly user = this.auth.user;
  protected readonly navOpen = signal(false);

  protected readonly items = computed<NavItem[]>(() =>
    this.all.filter((i) => i.show()),
  );

  private readonly all: NavItem[] = [
    { label: 'Dashboard', icon: 'fa-solid fa-house', path: '/app/dashboard', show: () => true },
    { label: 'Qualification', icon: 'fa-solid fa-clipboard-check', path: '/app/qualification', show: () => this.auth.user()?.role === 'worker' && !this.auth.user()?.qualified },
    { label: 'Jobs', icon: 'fa-solid fa-list-check', path: '/app/jobs', show: () => true },
    { label: 'History', icon: 'fa-solid fa-clock-rotate-left', path: '/app/history', show: () => true },
    { label: 'Wallet', icon: 'fa-solid fa-wallet', path: '/app/wallet', show: () => true },
    { label: 'Review queue', icon: 'fa-solid fa-magnifying-glass-chart', path: '/app/review', show: () => this.auth.hasRole('reviewer') },
    { label: 'Admin', icon: 'fa-solid fa-gear', path: '/app/admin', show: () => this.auth.hasRole('admin') },
    { label: 'Profile', icon: 'fa-solid fa-user', path: '/app/profile', show: () => true },
  ];

  constructor() {
    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe(() => this.navOpen.set(false));
  }
}
