export interface User {
  id: number;
  name?: string | null;
  email: string;
  husbandEmail?: string | null;
  partnerNotificationsEnabled?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponse {
  message: string;
  access_token: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  name: string;
  email: string;
  password: string;
  husbandEmail?: string;
  partnerNotificationsEnabled?: boolean;
  startDate?: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface Period {
  id: number;
  userId: number;
  startDate: string;
  endDate?: string | null;
  nextPeriodDate: string;
  reminderDate: string;
  isNotified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePeriodRequest {
  startDate: string;
  endDate?: string;
}

export interface UpdatePeriodRequest {
  startDate?: string;
  endDate?: string | null;
}

export type CyclePhase = 'menstrual' | 'follicular' | 'ovulation' | 'luteal';

export interface CycleInsights {
  averageCycleLength: number;
  averagePeriodDuration: number;
  shortestCycle: number | null;
  longestCycle: number | null;
  totalTracked: number;
  isEstimatedDefault: boolean;
  regularityLabel: 'Regular' | 'Slightly Irregular' | 'Irregular' | 'Insufficient Data';
  currentCycleDay: number | null;
  currentPhase: CyclePhase | null;
  nextExpectedPeriod: string | null;
  daysUntilNextPeriod: number | null;
  estimatedOvulationDate: string | null;
  fertileWindowStart: string | null;
  fertileWindowEnd: string | null;
  lastPeriodStart: string | null;
}

export interface NotificationLog {
  id: number;
  userId: number;
  periodId: number;
  recipientType: 'user' | 'partner';
  recipientEmail: string;
  scheduledFor: string;
  status: 'sent' | 'failed';
  attempts: number;
  errorMessage?: string | null;
  sentAt?: string | null;
  createdAt: string;
}

export interface ApiResponse<T> {
  message: string;
  data?: T;
}
