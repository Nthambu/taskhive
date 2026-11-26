import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-landing',
  imports: [RouterLink, ButtonModule],
  styles: `
    .nav { display:flex; align-items:center; justify-content:space-between; padding: 1rem 0; }
    .brand { display:flex; align-items:center; gap:.6rem; font-weight:800; font-size:1.25rem; color: var(--th-ink); }
    .logo { width:38px; height:38px; border-radius:11px; background: linear-gradient(135deg,#f59e0b,#fbbf24); color:#14172f; display:grid; place-items:center; }
    .hero { padding: 3.5rem 0 3rem; }
    .hero h1 { font-size: clamp(2.2rem, 5vw, 3.6rem); line-height: 1.05; }
    .hero h1 span { color: var(--th-primary); }
    .hero p.lead { font-size: 1.15rem; color: var(--th-ink-soft); max-width: 34rem; }
    .panel { background: linear-gradient(145deg,#312e81,#4f46e5); border-radius: 26px; color:#fff; padding: 1.75rem; box-shadow: 0 24px 60px rgba(79,70,229,.3); }
    .panel .row-item { display:flex; align-items:center; gap:.9rem; background: rgba(255,255,255,.1); border-radius: 14px; padding: .85rem 1rem; margin-top:.75rem; }
    .panel .row-item i { width: 2.2rem; height: 2.2rem; border-radius: 10px; display:grid; place-items:center; background:#fbbf24; color:#14172f; }
    .step { height:100%; }
    .step .num { width:2.4rem; height:2.4rem; border-radius: 12px; background: var(--th-primary-soft); color: var(--th-primary-dark); display:grid; place-items:center; font-weight:800; margin-bottom:.75rem; }
    .promise { background:#12143a; color:#e4e6ff; border-radius: 26px; padding: 2rem; }
    .promise li { margin-bottom:.6rem; }
    .promise i { color:#fbbf24; margin-right:.5rem; }
    details { background: var(--th-surface); border:1px solid var(--th-line); border-radius: 14px; padding: 1rem 1.2rem; margin-bottom:.7rem; }
    summary { font-weight:600; cursor:pointer; }
    details p { margin: .75rem 0 0; color: var(--th-ink-soft); }
    footer { border-top:1px solid var(--th-line); margin-top:3.5rem; padding: 1.5rem 0 2.5rem; color: var(--th-ink-soft); font-size:.9rem; }
  `,
  template: `
    <div class="container">
      <div class="nav">
        <a class="brand" routerLink="/"><span class="logo"><i class="fa-solid fa-hexagon-nodes"></i></span> TaskHive</a>
        <div class="d-flex gap-2 align-items-center">
          <a routerLink="/login" class="btn btn-link fw-semibold">Sign in</a>
          <p-button label="Create free account" routerLink="/register" />
        </div>
      </div>

      <section class="hero row align-items-center g-5">
        <div class="col-lg-7">
          <span class="th-chip amber mb-3"><i class="fa-solid fa-sparkles"></i> AI training work, from Kenya</span>
          <h1>Help train AI. <span>Get paid for your skills.</span></h1>
          <p class="lead mt-3">
            TaskHive connects Kenyans with paid AI training tasks: reviewing answers, spotting mistakes and labelling data.
            Qualify for free, work when it suits you, and withdraw to M-Pesa.
          </p>
          <div class="d-flex flex-wrap gap-2 mt-4">
            <p-button label="Start free" icon="pi pi-arrow-right" iconPos="right" size="large" routerLink="/register" />
            <p-button label="See how it works" severity="secondary" [outlined]="true" size="large" (onClick)="scroll('how')" />
          </div>
          <div class="mt-4 muted small"><i class="fa-solid fa-circle-check text-success me-1"></i> No sign-up fee &nbsp; <i class="fa-solid fa-circle-check text-success me-1"></i> No task unlock fee &nbsp; <i class="fa-solid fa-circle-check text-success me-1"></i> No withdrawal fee</div>
        </div>
        <div class="col-lg-5">
          <div class="panel">
            <div class="fw-bold fs-5">What a typical task looks like</div>
            <div class="row-item"><i class="fa-solid fa-comment-dots"></i><div><div class="fw-semibold">Read an AI answer</div><div class="small opacity-75">A short question and the AI's reply</div></div></div>
            <div class="row-item"><i class="fa-solid fa-star-half-stroke"></i><div><div class="fw-semibold">Judge its quality</div><div class="small opacity-75">Rate accuracy, then say why</div></div></div>
            <div class="row-item"><i class="fa-solid fa-circle-check"></i><div><div class="fw-semibold">A reviewer checks your work</div><div class="small opacity-75">Approved tasks are added to your wallet</div></div></div>
          </div>
        </div>
      </section>

      <section id="how" class="py-4">
        <h2 class="mb-4">How it works</h2>
        <div class="row g-3">
          <div class="col-md-4"><div class="th-card step"><div class="num">1</div><h5>Create a free account</h5><p class="muted mb-0">Sign up with your email. You only need a phone number when you're ready to withdraw.</p></div></div>
          <div class="col-md-4"><div class="th-card step"><div class="num">2</div><h5>Pass the free test</h5><p class="muted mb-0">A short quiz on reading, accuracy and judgement. It costs nothing and you can retry the next day.</p></div></div>
          <div class="col-md-4"><div class="th-card step"><div class="num">3</div><h5>Work and withdraw</h5><p class="muted mb-0">Pick a project, see the pay per task up front, and cash out to M-Pesa once you reach KES 500.</p></div></div>
        </div>
      </section>

      <section class="py-4">
        <div class="promise">
          <h2 class="h3 text-white">Our promise to workers</h2>
          <ul class="list-unstyled mb-0 mt-3">
            <li><i class="fa-solid fa-check"></i> You will never be asked to pay to join, unlock tasks or upgrade to earn.</li>
            <li><i class="fa-solid fa-check"></i> The pay for each task is shown before you start it.</li>
            <li><i class="fa-solid fa-check"></i> Withdrawals have a low minimum (KES 500) and no fee.</li>
            <li><i class="fa-solid fa-check"></i> If we reject work, we tell you why.</li>
          </ul>
        </div>
      </section>

      <section class="py-4">
        <h2 class="mb-3">Questions</h2>
        <details><summary>Does it cost anything to join?</summary><p>No. Creating an account, taking the qualification test, working on tasks and withdrawing are all free. TaskHive is paid by the companies that need data labelled, not by workers.</p></details>
        <details><summary>How much can I earn?</summary><p>Each project shows its pay per task before you begin. Earnings depend on how many tasks are available and how many of yours are approved, so we don't promise a fixed income.</p></details>
        <details><summary>How do I get paid?</summary><p>Approved tasks are added to your wallet. Once your balance reaches KES 500 you can request a withdrawal to your M-Pesa number.</p></details>
        <details><summary>Why are tasks reviewed?</summary><p>Clients rely on accurate data, so a reviewer checks each submission. Approved work is paid; rejected work comes with feedback so you can improve.</p></details>
      </section>

      <footer>© {{ year }} TaskHive. Built in Kenya.</footer>
    </div>
  `,
})
export class LandingPage {
  protected readonly year = new Date().getFullYear();

  protected scroll(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }
}
