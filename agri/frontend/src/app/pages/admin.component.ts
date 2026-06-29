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
  template: `
    <div class="flex-1 p-6 bg-gray-50 min-h-screen space-y-6">

      <!-- Header -->
      <div>
        <h2 class="text-2xl font-bold text-gray-900">Admin Panel</h2>
        <p class="text-sm text-gray-500 mt-0.5">Platform management and user administration.</p>
      </div>

      <!-- Tabs -->
      <div class="flex gap-1 border-b border-gray-200">
        @for (tab of tabs; track tab.id) {
          <button (click)="activeTab.set(tab.id)"
            [class]="activeTab() === tab.id
              ? 'border-b-2 border-green-600 text-green-700 font-medium'
              : 'text-gray-500 hover:text-gray-700'"
            class="px-4 py-2.5 text-sm transition-colors">{{ tab.label }}</button>
        }
      </div>

      <!-- ── OVERVIEW TAB ── -->
      @if (activeTab() === 'overview') {
        @if (statsLoading()) {
          <div class="flex justify-center py-16"><svg class="animate-spin h-7 w-7 text-green-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg></div>
        } @else {
          <!-- Stats -->
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div class="bg-white rounded-xl border border-gray-200 p-4">
              <p class="text-xs text-gray-500">Total Users</p>
              <p class="text-2xl font-bold text-gray-900 mt-1">{{ stats()?.total_users }}</p>
            </div>
            <div class="bg-white rounded-xl border border-gray-200 p-4">
              <p class="text-xs text-gray-500">Total Sensors</p>
              <p class="text-2xl font-bold text-gray-900 mt-1">{{ stats()?.total_sensors }}</p>
            </div>
            <div class="bg-white rounded-xl border border-gray-200 p-4">
              <p class="text-xs text-gray-500">Active Subscriptions</p>
              <p class="text-2xl font-bold text-gray-900 mt-1">{{ stats()?.active_subscriptions }}</p>
            </div>
            <div class="bg-white rounded-xl border border-gray-200 p-4">
              <p class="text-xs text-gray-500">Total Revenue</p>
              <p class="text-2xl font-bold text-green-600 mt-1">\${{ stats()?.total_revenue | number:'1.0-0' }}</p>
            </div>
          </div>

          <!-- Revenue Chart + Activity -->
          <div class="grid lg:grid-cols-3 gap-4">
            <!-- Revenue bar chart -->
            <div class="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5">
              <h3 class="text-sm font-semibold text-gray-800 mb-4">Monthly Revenue</h3>
              <div class="flex items-end gap-1.5 h-40">
                @for (point of revenue(); track point.month) {
                  <div class="flex-1 flex flex-col items-center gap-1">
                    <div class="w-full bg-green-500 rounded-t-sm transition-all hover:bg-green-600"
                      [style.height.%]="(point.amount / maxRevenue()) * 100"
                      [title]="point.month + ': $' + point.amount"></div>
                    <span class="text-xs text-gray-400">{{ point.month }}</span>
                  </div>
                }
              </div>
            </div>
            <!-- Activity log -->
            <div class="bg-white rounded-xl border border-gray-200 p-5">
              <h3 class="text-sm font-semibold text-gray-800 mb-3">Recent Activity</h3>
              <div class="space-y-3">
                @for (entry of activity(); track entry.id) {
                  <div class="flex items-start gap-2">
                    <div class="w-7 h-7 rounded-full bg-green-100 flex items-center justify-center text-green-700 text-xs font-semibold flex-shrink-0">
                      {{ entry.user_name.charAt(0).toUpperCase() }}
                    </div>
                    <div>
                      <p class="text-xs font-medium text-gray-800">{{ entry.user_name }}</p>
                      <p class="text-xs text-gray-500">{{ entry.action }} · {{ entry.timestamp | date:'MMM d, h:mm a' }}</p>
                    </div>
                  </div>
                }
                @empty {
                  <p class="text-xs text-gray-400">No recent activity.</p>
                }
              </div>
            </div>
          </div>
        }
      }

      <!-- ── USERS TAB ── -->
      @if (activeTab() === 'users') {
        <div class="space-y-4">
          <!-- Toolbar -->
          <div class="flex flex-wrap gap-3 items-center justify-between">
            <div class="flex gap-2">
              <div class="relative">
                <svg class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                <input [(ngModel)]="userSearch" (ngModelChange)="searchUsers()" type="text" placeholder="Search users…"
                  class="pl-9 pr-3 h-9 w-56 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
              </div>
              <select [(ngModel)]="userStatusFilter" (change)="searchUsers()"
                class="h-9 px-3 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
                <option value="cancelled">Cancelled</option>
                <option value="pending">Pending</option>
              </select>
            </div>
            <button (click)="openUserForm(null)"
              class="flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Add User
            </button>
          </div>

          <!-- Users Table -->
          <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
            @if (usersLoading()) {
              <div class="flex justify-center py-12"><svg class="animate-spin h-7 w-7 text-green-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg></div>
            } @else {
              <table class="w-full text-sm">
                <thead class="border-b border-gray-100 bg-gray-50">
                  <tr>
                    <th class="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th class="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Email</th>
                    <th class="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Farm</th>
                    <th class="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Role</th>
                    <th class="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th class="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Last Login</th>
                    <th class="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (user of users(); track user.id) {
                    <tr class="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                      <td class="px-5 py-3">
                        <div class="flex items-center gap-2">
                          <div class="w-7 h-7 rounded-full bg-green-100 flex items-center justify-center text-green-700 text-xs font-semibold flex-shrink-0">
                            {{ user.name.charAt(0).toUpperCase() }}
                          </div>
                          <span class="font-medium text-gray-900">{{ user.name }}</span>
                        </div>
                      </td>
                      <td class="px-5 py-3 text-gray-600">{{ user.email }}</td>
                      <td class="px-5 py-3 text-gray-600">{{ user.farm_name }}</td>
                      <td class="px-5 py-3">
                        <span [class]="user.role === 'admin' ? 'bg-purple-50 text-purple-700' : 'bg-gray-100 text-gray-600'"
                          class="px-2 py-0.5 rounded text-xs font-medium capitalize">{{ user.role }}</span>
                      </td>
                      <td class="px-5 py-3">
                        <span [class]="userStatusClass(user.status)"
                          class="px-2 py-0.5 rounded text-xs font-medium capitalize">{{ user.status }}</span>
                      </td>
                      <td class="px-5 py-3 text-gray-500 text-xs">
                        {{ user.last_login ? (user.last_login | date:'MMM d, y') : '—' }}
                      </td>
                      <td class="px-5 py-3 text-right">
                        <div class="flex items-center justify-end gap-1">
                          <button (click)="openUserForm(user)"
                            class="p-1.5 rounded-lg text-gray-400 hover:text-green-600 hover:bg-green-50 transition-colors" title="Edit">
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                          </button>
                          <button (click)="confirmDeleteUser(user)"
                            class="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors" title="Delete">
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  }
                  @empty {
                    <tr><td colspan="7" class="text-center py-10 text-gray-400 text-sm">No users found.</td></tr>
                  }
                </tbody>
              </table>
              <!-- Pagination -->
              @if (userTotal() > userPageSize) {
                <div class="flex items-center justify-between px-5 py-3 border-t border-gray-100">
                  <p class="text-xs text-gray-500">{{ userTotal() }} users total</p>
                  <div class="flex gap-2">
                    <button (click)="userPrev()" [disabled]="userPage() === 1"
                      class="h-8 px-3 text-xs border border-gray-200 rounded-lg bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed">Previous</button>
                    <button (click)="userNext()" [disabled]="userPage() * userPageSize >= userTotal()"
                      class="h-8 px-3 text-xs border border-gray-200 rounded-lg bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed">Next</button>
                  </div>
                </div>
              }
            }
          </div>
        </div>
      }
    </div>

    <!-- User Form Dialog -->
    @if (showUserForm()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-md">
          <div class="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h3 class="text-base font-semibold text-gray-900">{{ editingUser ? 'Edit User' : 'Create User' }}</h3>
            <button (click)="showUserForm.set(false)" class="text-gray-400 hover:text-gray-600">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
          <div class="px-6 py-4 space-y-3">
            <div>
              <label class="block text-xs font-medium text-gray-600 mb-1">Full Name *</label>
              <input [(ngModel)]="userForm.name" type="text" placeholder="John Doe"
                class="w-full h-9 px-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
            </div>
            @if (!editingUser) {
              <div>
                <label class="block text-xs font-medium text-gray-600 mb-1">Email *</label>
                <input [(ngModel)]="userForm.email" type="email" placeholder="john@farm.com"
                  class="w-full h-9 px-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
              </div>
            }
            <div>
              <label class="block text-xs font-medium text-gray-600 mb-1">Farm Name *</label>
              <input [(ngModel)]="userForm.farm_name" type="text" placeholder="Green Acres"
                class="w-full h-9 px-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-medium text-gray-600 mb-1">Role</label>
                <select [(ngModel)]="userForm.role"
                  class="w-full h-9 px-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-600 mb-1">Status</label>
                <select [(ngModel)]="userForm.status"
                  class="w-full h-9 px-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
            </div>
            @if (!editingUser) {
              <div>
                <label class="block text-xs font-medium text-gray-600 mb-1">Password *</label>
                <input [(ngModel)]="userForm.password" type="password" placeholder="Min. 6 characters"
                  class="w-full h-9 px-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
              </div>
            }
            @if (userFormError()) {
              <p class="text-xs text-red-500">{{ userFormError() }}</p>
            }
          </div>
          <div class="flex gap-3 px-6 py-4 border-t border-gray-100">
            <button (click)="showUserForm.set(false)"
              class="flex-1 h-9 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
            <button (click)="submitUserForm()" [disabled]="userSaving()"
              class="flex-1 h-9 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-700 disabled:opacity-50">
              {{ userSaving() ? 'Saving…' : (editingUser ? 'Save Changes' : 'Create User') }}
            </button>
          </div>
        </div>
      </div>
    }

    <!-- Delete User Confirm -->
    @if (deleteUserTarget()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
          <h3 class="text-base font-semibold text-gray-900 mb-2">Delete User</h3>
          <p class="text-sm text-gray-500 mb-6">
            Delete <span class="font-medium text-gray-800">{{ deleteUserTarget()?.name }}</span>? This cannot be undone.
          </p>
          <div class="flex gap-3">
            <button (click)="deleteUserTarget.set(null)"
              class="flex-1 h-9 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
            <button (click)="doDeleteUser()" [disabled]="userSaving()"
              class="flex-1 h-9 rounded-lg bg-red-500 text-white text-sm font-medium hover:bg-red-600 disabled:opacity-50">
              {{ userSaving() ? 'Deleting…' : 'Delete' }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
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
