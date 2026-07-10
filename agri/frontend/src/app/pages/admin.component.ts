import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpParams } from '@angular/common/http';
import { API_ENDPOINTS } from '../core/enums/api.endpoints';

interface PlatformStats { total_users: number; total_sensors: number; active_subscriptions: number; total_revenue: number; }
interface RevenuePoint { month: string; amount: number; }
interface ActivityEntry { id: string; user_name: string; action: string; timestamp: string; }
interface AdminUser { id: string; name: string; email: string; farm_name: string; role: string; status: string; last_login: string | null; created_at: string; }
interface PaginatedUsers { items: AdminUser[]; total: number; page: number; size: number; }

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css',
})
export class AdminComponent implements OnInit {
  private http = inject(HttpClient);

  tabs = [{ id: 'overview', label: 'Overview' }, { id: 'users', label: 'Users' }];
  activeTab = signal('overview');

  // Overview
  stats = signal<PlatformStats | null>(null);
  revenue = signal<RevenuePoint[]>([]);
  activity = signal<ActivityEntry[]>([]);
  statsLoading = signal(true);

  // Users
  users = signal<AdminUser[]>([]);
  userTotal = signal(0);
  userPage = signal(1);
  userPageSize = 20;
  usersLoading = signal(false);
  userSearch = '';
  userStatusFilter = '';

  // User form
  showUserForm = signal(false);
  editingUser: AdminUser | null = null;
  userForm = this.emptyUserForm();
  userFormError = signal('');
  userSaving = signal(false);
  deleteUserTarget = signal<AdminUser | null>(null);

  get maxRevenue(): () => number {
    return () => Math.max(...this.revenue().map(r => r.amount), 1);
  }

  ngOnInit(): void {
    this.loadOverview();
    this.loadUsers();
  }

  loadOverview(): void {
    this.statsLoading.set(true);
    this.http.get<PlatformStats>(`${API_ENDPOINTS.ADMIN}/stats`).subscribe({
      next: (s) => { this.stats.set(s); this.statsLoading.set(false); },
      error: () => this.statsLoading.set(false),
    });
    this.http.get<RevenuePoint[]>(`${API_ENDPOINTS.ADMIN}/revenue`).subscribe({
      next: (r) => this.revenue.set(r),
    });
    this.http.get<ActivityEntry[]>(`${API_ENDPOINTS.ADMIN}/activity`).subscribe({
      next: (a) => this.activity.set(a),
    });
  }

  loadUsers(): void {
    this.usersLoading.set(true);
    let params = new HttpParams().set('page', this.userPage()).set('size', this.userPageSize);
    if (this.userSearch) params = params.set('search', this.userSearch);
    if (this.userStatusFilter) params = params.set('status', this.userStatusFilter);
    this.http.get<PaginatedUsers>(`${API_ENDPOINTS.ADMIN}/users`, { params }).subscribe({
      next: (r) => { this.users.set(r.items); this.userTotal.set(r.total); this.usersLoading.set(false); },
      error: () => this.usersLoading.set(false),
    });
  }

  searchUsers(): void { this.userPage.set(1); this.loadUsers(); }
  userPrev(): void { if (this.userPage() > 1) { this.userPage.update(p => p - 1); this.loadUsers(); } }
  userNext(): void { if (this.userPage() * this.userPageSize < this.userTotal()) { this.userPage.update(p => p + 1); this.loadUsers(); } }

  openUserForm(user: AdminUser | null): void {
    this.editingUser = user;
    this.userForm = user
      ? { name: user.name, email: user.email, farm_name: user.farm_name, role: user.role, status: user.status, password: '' }
      : this.emptyUserForm();
    this.userFormError.set('');
    this.showUserForm.set(true);
  }

  submitUserForm(): void {
    if (!this.userForm.name || !this.userForm.farm_name) {
      this.userFormError.set('Name and farm name are required.'); return;
    }
    if (!this.editingUser && (!this.userForm.email || !this.userForm.password)) {
      this.userFormError.set('Email and password are required for new users.'); return;
    }
    this.userSaving.set(true);
    this.userFormError.set('');

    const call = this.editingUser
      ? this.http.patch(`${API_ENDPOINTS.ADMIN}/users/${this.editingUser.id}`,
          { name: this.userForm.name, farm_name: this.userForm.farm_name, role: this.userForm.role, status: this.userForm.status })
      : this.http.post(`${API_ENDPOINTS.ADMIN}/users`,
          { name: this.userForm.name, email: this.userForm.email, farm_name: this.userForm.farm_name, role: this.userForm.role, password: this.userForm.password });

    call.subscribe({
      next: () => { this.userSaving.set(false); this.showUserForm.set(false); this.loadUsers(); },
      error: (err) => { this.userSaving.set(false); this.userFormError.set(err?.error?.detail || 'An error occurred.'); },
    });
  }

  confirmDeleteUser(user: AdminUser): void { this.deleteUserTarget.set(user); }

  doDeleteUser(): void {
    const u = this.deleteUserTarget();
    if (!u) return;
    this.userSaving.set(true);
    this.http.delete(`${API_ENDPOINTS.ADMIN}/users/${u.id}`).subscribe({
      next: () => { this.userSaving.set(false); this.deleteUserTarget.set(null); this.loadUsers(); this.loadOverview(); },
      error: () => this.userSaving.set(false),
    });
  }

  private emptyUserForm() {
    return { name: '', email: '', farm_name: '', role: 'user', status: 'active', password: '' };
  }

  userStatusClass(status: string): string {
    switch (status) {
      case 'active':    return 'bg-green-50 text-green-700';
      case 'suspended': return 'bg-red-50 text-red-600';
      case 'cancelled': return 'bg-gray-100 text-gray-500';
      case 'past_due':  return 'bg-amber-50 text-amber-700';
      case 'pending':   return 'bg-blue-50 text-blue-600';
      default:          return 'bg-gray-100 text-gray-500';
    }
  }
}
