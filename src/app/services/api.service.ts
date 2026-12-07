import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  User,
  AuthResponse,
  LoginRequest,
  SignupRequest,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  Period,
  CreatePeriodRequest,
  UpdatePeriodRequest,
  CycleInsights,
  NotificationLog,
  ApiResponse,
} from '../models';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private readonly apiUrl = environment.apiUrl;

  constructor(private readonly http: HttpClient) {}

  // ==================== Auth Endpoints ====================
  signup(data: SignupRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/signup`, data);
  }

  login(data: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/login`, data);
  }

  forgotPassword(data: ForgotPasswordRequest): Observable<ApiResponse<null>> {
    return this.http.post<ApiResponse<null>>(`${this.apiUrl}/auth/forgot-password`, data);
  }

  resetPassword(data: ResetPasswordRequest): Observable<ApiResponse<null>> {
    return this.http.post<ApiResponse<null>>(`${this.apiUrl}/auth/reset-password`, data);
  }

  changePassword(data: ChangePasswordRequest): Observable<ApiResponse<null>> {
    return this.http.put<ApiResponse<null>>(`${this.apiUrl}/auth/change-password`, data);
  }

  // ==================== User Endpoints ====================
  getProfile(): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/users/profile`);
  }

  updateProfile(data: Partial<User>): Observable<ApiResponse<User>> {
    return this.http.put<ApiResponse<User>>(`${this.apiUrl}/users/profile`, data);
  }

  // ==================== Period Endpoints ====================
  createPeriod(data: CreatePeriodRequest): Observable<ApiResponse<Period>> {
    return this.http.post<ApiResponse<Period>>(`${this.apiUrl}/periods`, data);
  }

  getPeriods(): Observable<ApiResponse<Period[]>> {
    return this.http.get<ApiResponse<Period[]>>(`${this.apiUrl}/periods`);
  }

  getCycleInsights(): Observable<ApiResponse<CycleInsights>> {
    return this.http.get<ApiResponse<CycleInsights>>(`${this.apiUrl}/periods/insights`);
  }

  updatePeriod(id: number, data: UpdatePeriodRequest): Observable<ApiResponse<Period>> {
    return this.http.put<ApiResponse<Period>>(`${this.apiUrl}/periods/${id}`, data);
  }

  deletePeriod(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.apiUrl}/periods/${id}`);
  }

  // ==================== Notification Endpoints ====================
  getNotificationHistory(): Observable<ApiResponse<NotificationLog[]>> {
    return this.http.get<ApiResponse<NotificationLog[]>>(`${this.apiUrl}/notifications/history`);
  }
}
