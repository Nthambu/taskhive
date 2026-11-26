export type Role = 'worker' | 'reviewer' | 'admin';
export type ProjectType = 'rating' | 'comparison' | 'classification';
export type SubmissionStatus = 'pending' | 'approved' | 'rejected';
export type PayoutStatus = 'pending' | 'paid' | 'rejected';

export interface User {
  id: string;
  email: string;
  fullName: string | null;
  phone: string | null;
  role: Role;
  qualified: boolean;
  createdAt: string;
}

export interface Session {
  accessToken: string;
  user: User;
}

export interface QualificationQuestion {
  id: string;
  skill: string;
  prompt: string;
  options: string[];
}

export interface QualificationTest {
  passMark: number;
  maxAttemptsPerDay: number;
  questions: QualificationQuestion[];
}

export interface AttemptResult {
  passed: boolean;
  alreadyQualified?: boolean;
  correct?: number;
  total?: number;
  attemptsLeftToday?: number;
}

export interface ProjectSummary {
  id: string;
  title: string;
  description: string;
  type: ProjectType;
  payPerTaskKes: number;
  availableTasks: number;
}

export interface TaskPayload {
  prompt?: string;
  response?: string;
  responseA?: string;
  responseB?: string;
  [key: string]: unknown;
}

export interface ClaimedTask {
  task: { id: string; payload: TaskPayload; reservedUntil: string } | null;
  project?: {
    id: string;
    title: string;
    type: ProjectType;
    instructions: string;
    labels: string[] | null;
    payPerTaskKes: number;
  };
  message?: string;
}

export interface SubmissionRow {
  id: string;
  projectTitle: string;
  status: SubmissionStatus;
  payoutKes: number;
  reviewNote: string | null;
  createdAt: string;
  reviewedAt: string | null;
}

export interface ReviewItem {
  id: string;
  flagged: boolean;
  timeSpentSec: number;
  answer: Record<string, unknown>;
  payoutKes: number;
  task: TaskPayload | null;
  project: { title: string; type?: ProjectType; instructions: string };
  createdAt: string;
}

export interface WalletSummary {
  currency: 'KES';
  balanceKes: number;
  totalEarnedKes: number;
  pendingReviewKes: number;
  minPayoutKes: number;
  canWithdraw: boolean;
  workerFeesKes: number;
}

export interface LedgerRow {
  id: string;
  amountKes: number;
  type: 'task_earning' | 'payout' | 'payout_reversal' | 'adjustment';
  note: string | null;
  createdAt: string;
}

export interface Payout {
  id: string;
  userId: string;
  amountKes: number;
  phone: string;
  status: PayoutStatus;
  mpesaReceipt: string | null;
  failureReason: string | null;
  createdAt: string;
  processedAt: string | null;
}

export interface AdminProject {
  id: string;
  title: string;
  description: string;
  instructions: string;
  type: ProjectType;
  status: 'draft' | 'active' | 'paused';
  payPerTaskKes: number;
  minSeconds: number;
  labels: string[] | null;
}
