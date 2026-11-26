import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import {
  AdminProject,
  AttemptResult,
  ClaimedTask,
  LedgerRow,
  Payout,
  ProjectSummary,
  QualificationTest,
  ReviewItem,
  Session,
  SubmissionRow,
  User,
  WalletSummary,
} from './models';

export const API_URL = '/api/v1';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  // auth
  register(body: { email: string; password: string; fullName?: string; phone?: string }) {
    return this.http.post<Session>(`${API_URL}/auth/register`, body);
  }
  login(body: { email: string; password: string }) {
    return this.http.post<Session>(`${API_URL}/auth/login`, body);
  }
  me() {
    return this.http.get<User>(`${API_URL}/auth/me`);
  }

  // qualification
  qualificationTest() {
    return this.http.get<QualificationTest>(`${API_URL}/qualification/test`);
  }
  submitQualification(answers: { questionId: string; choice: number }[]) {
    return this.http.post<AttemptResult>(`${API_URL}/qualification/attempts`, { answers });
  }

  // work
  projects() {
    return this.http.get<ProjectSummary[]>(`${API_URL}/projects`);
  }
  nextTask(projectId: string) {
    return this.http.post<ClaimedTask>(`${API_URL}/projects/${projectId}/next-task`, {});
  }
  submitTask(body: { taskId: string; answer: Record<string, unknown>; timeSpentSec: number }) {
    return this.http.post<{ id: string; status: string }>(`${API_URL}/submissions`, body);
  }
  mySubmissions() {
    return this.http.get<SubmissionRow[]>(`${API_URL}/submissions/mine`);
  }

  // wallet
  wallet() {
    return this.http.get<WalletSummary>(`${API_URL}/wallet`);
  }
  ledger() {
    return this.http.get<LedgerRow[]>(`${API_URL}/wallet/ledger`);
  }
  requestPayout(body: { amountKes: number; phone?: string }) {
    return this.http.post<Payout>(`${API_URL}/payouts`, body);
  }
  myPayouts() {
    return this.http.get<Payout[]>(`${API_URL}/payouts/mine`);
  }

  // review
  reviewQueue() {
    return this.http.get<ReviewItem[]>(`${API_URL}/review/queue`);
  }
  review(id: string, body: { approve: boolean; note?: string }) {
    return this.http.post<{ id: string; status: string }>(`${API_URL}/review/${id}`, body);
  }

  // admin
  adminProjects() {
    return this.http.get<AdminProject[]>(`${API_URL}/admin/projects`);
  }
  createProject(body: Record<string, unknown>) {
    return this.http.post<AdminProject>(`${API_URL}/admin/projects`, body);
  }
  setProjectStatus(id: string, status: string) {
    return this.http.patch<AdminProject>(`${API_URL}/admin/projects/${id}/status`, { status });
  }
  addTasks(id: string, tasks: { payload: Record<string, unknown> }[]) {
    return this.http.post<{ added: number }>(`${API_URL}/admin/projects/${id}/tasks`, { tasks });
  }
  pendingPayouts() {
    return this.http.get<Payout[]>(`${API_URL}/admin/payouts`);
  }
  markPaid(id: string, mpesaReceipt: string) {
    return this.http.post<Payout>(`${API_URL}/admin/payouts/${id}/mark-paid`, { mpesaReceipt });
  }
  rejectPayout(id: string, reason: string) {
    return this.http.post<Payout>(`${API_URL}/admin/payouts/${id}/reject`, { reason });
  }
}
