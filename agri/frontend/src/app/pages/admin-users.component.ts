import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpParams } from '@angular/common/http';
import { API_ENDPOINTS } from '../core/enums/api.endpoints';

interface AdminUser {
  id: string; name: string; email: string; farm_name: string;
  role: string; status: string; plan_name: string | null;
  billing_cycle: string | null; sensor_count: number; mrr: number;
  last_login: string | null; created_at: string;
}
interface PaginatedUsers { items: AdminUser[]; total: number; page: number; size: number; }

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="flex-1 p-6 bg-gray-50 min-h-screen space-y-5">

      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-bold text-gray-900">Users</h2>
          <p class="text-sm text-gray-500 mt-0.5">Manage platform users, subscriptions, and access.</p>
        </div>
        <button (click)="openForm(null)"
          class="flex items-center gap-2 px-4 py-2.5 bg-green-600 text-white text-sm font-semibold rounded-lg hover:bg-green-700 transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Create User
        </button>
      </div>

      <!-- Search + Filter -->
      <div class="bg-white rounded-xl border border-gray-200 p-4 flex flex-wrap gap-3 items-center justify-between">
        <div class="relative flex-1 min-w-48">
          <svg class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input [(ngModel)]="searchQuery" (ngModelChange)="onSearch()" type="text"
            placeholder="Search by name, email, or farm..."
            class="w-full pl-9 pr-3 h-10 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
        </div>
        <select [(ngModel)]="statusFilter" (change)="onSearch()"
          class="h-10 px-3 pr-8 rounded-lg border border-gray-200 bg-white text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500">
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
          <option value="cancelled">Cancelled</option>
          <option value="pending">Pending</option>
        </select>
      </div>

      <!-- Table -->
      <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
        @if (loading()) {
          <div class="flex justify-center py-16">
            <svg class="animate-spin h-7 w-7 text-green-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
          </div>
        } @else {
          <table class="w-full text-sm">
            <thead class="border-b border-gray-100">
              <tr>
                <th class="text-left px-5 py-3.5 text-xs font-medium text-gray-500">User / Farm</th>
                <th class="text-left px-5 py-3.5 text-xs font-medium text-gray-500">Status</th>
                <th class="text-left px-5 py-3.5 text-xs font-medium text-gray-500">Plan</th>
                <th class="text-left px-5 py-3.5 text-xs font-medium text-gray-500">Sensors</th>
                <th class="text-left px-5 py-3.5 text-xs font-medium text-gray-500">MRR</th>
                <th class="text-left px-5 py-3.5 text-xs font-medium text-gray-500">Joined</th>
                <th class="px-5 py-3.5"></th>
              </tr>
            </thead>
            <tbody>
              @for (user of users(); track user.id) {
                <tr class="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <!-- User / Farm -->
                  <td class="px-5 py-3.5">
                    <div class="flex items-center gap-3">
                      <div class="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center text-green-700 text-xs font-bold flex-shrink-0">
                        {{ initials(user.name) }}
                      </div>
                      <div>
                        <p class="font-medium text-gray-900">{{ user.name }}</p>
                        <p class="text-xs text-gray-400">{{ user.email }} • {{ user.farm_name }}</p>
                      </div>
                    </div>
                  </td>
                  <!-- Status -->
                  <td class="px-5 py-3.5">
                    <span [class]="statusClass(user.status)"
                      class="px-2.5 py-1 rounded-full text-xs font-semibold capitalize">{{ user.status }}</span>
                  </td>
                  <!-- Plan -->
                  <td class="px-5 py-3.5">
                    @if (user.plan_name) {
                      <p class="text-sm font-medium text-gray-800">{{ user.plan_name }}</p>
                      <p class="text-xs text-gray-400 capitalize">{{ user.billing_cycle }}</p>
                    } @else {
                      <span class="text-xs text-gray-400">—</span>
                    }
                  </td>
                  <!-- Sensors -->
                  <td class="px-5 py-3.5 text-gray-700 font-medium">{{ user.sensor_count }}</td>
                  <!-- MRR -->
                  <td class="px-5 py-3.5 font-semibold text-gray-800">\${{ user.mrr | number:'1.0-0' }}</td>
                  <!-- Joined -->
                  <td class="px-5 py-3.5 text-gray-500 text-xs">{{ user.created_at | date:'MMM d, y' }}</td>
                  <!-- Actions -->
                  <td class="px-5 py-3.5">
                    <div class="flex items-center gap-1 justify-end">
                      <button (click)="openForm(user)"
                        class="p-1.5 rounded-lg text-gray-400 hover:text-green-600 hover:bg-green-50 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                      </button>
                      <button (click)="confirmDelete(user)"
                        class="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              }
              @empty {
                <tr><td colspan="7" class="text-center py-12 text-gray-400 text-sm">No users found.</td></tr>
              }
            </tbody>
          </table>

          @if (total() > pageSize) {
            <div class="flex items-center justify-between px-5 py-3 border-t border-gray-100">
              <p class="text-xs text-gray-500">{{ total() }} users total</p>
              <div class="flex gap-2">
                <button (click)="prevPage()" [disabled]="page() === 1"
                  class="h-8 px-3 text-xs border border-gray-200 rounded-lg bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed">Previous</button>
                <button (click)="nextPage()" [disabled]="page() * pageSize >= total()"
                  class="h-8 px-3 text-xs border border-gray-200 rounded-lg bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed">Next</button>
              </div>
            </div>
          }
        }
      </div>
    </div>

    <!-- Form Dialog -->
    @if (showForm()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-md">
          <div class="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h3 class="text-base font-semibold text-gray-900">{{ editing ? 'Edit User' : 'Create User' }}</h3>
            <button (click)="showForm.set(false)" class="text-gray-400 hover:text-gray-600">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
          <div class="px-6 py-4 space-y-3">
            <div>
              <label class="block text-xs font-medium text-gray-600 mb-1">Full Name *</label>
              <input [(ngModel)]="form.name" type="text" placeholder="John Doe"
                class="w-full h-9 px-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
            </div>
            @if (!editing) {
              <div>
                <label class="block text-xs font-medium text-gray-600 mb-1">Email *</label>
                <input [(ngModel)]="form.email" type="email" placeholder="john@farm.com"
                  class="w-full h-9 px-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
              </div>
            }
            <div>
              <label class="block text-xs font-medium text-gray-600 mb-1">Farm Name *</label>
              <input [(ngModel)]="form.farm_name" type="text" placeholder="Green Acres"
                class="w-full h-9 px-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-medium text-gray-600 mb-1">Role</label>
                <select [(ngModel)]="form.role"
                  class="w-full h-9 px-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-600 mb-1">Status</label>
                <select [(ngModel)]="form.status"
                  class="w-full h-9 px-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
            </div>
            @if (!editing) {
              <div>
                <label class="block text-xs font-medium text-gray-600 mb-1">Password *</label>
                <input [(ngModel)]="form.password" type="password" placeholder="Min. 6 characters"
                  class="w-full h-9 px-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
              </div>
            }
            @if (formError()) {
              <p class="text-xs text-red-500">{{ formError() }}</p>
            }
          </div>
          <div class="flex gap-3 px-6 py-4 border-t border-gray-100">
            <button (click)="showForm.set(false)"
              class="flex-1 h-9 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
            <button (click)="submit()" [disabled]="saving()"
              class="flex-1 h-9 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-700 disabled:opacity-50">
              {{ saving() ? 'Saving…' : (editing ? 'Save Changes' : 'Create User') }}
            </button>
          </div>
        </div>
      </div>
    }

    <!-- Delete Confirm -->
    @if (deleteTarget()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
          <h3 class="text-base font-semibold text-gray-900 mb-2">Delete User</h3>
          <p class="text-sm text-gray-500 mb-6">
            Delete <span class="font-medium text-gray-800">{{ deleteTarget()?.name }}</span>? This cannot be undone.
          </p>
          <div class="flex gap-3">
            <button (click)="deleteTarget.set(null)"
              class="flex-1 h-9 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
            <button (click)="doDelete()" [disabled]="saving()"
              class="flex-1 h-9 rounded-lg bg-red-500 text-white text-sm font-medium hover:bg-red-600 disabled:opacity-50">
              {{ saving() ? 'Deleting…' : 'Delete' }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class AdminUsersComponent implements OnInit {
  private http = inject(HttpClient);

  users = signal<AdminUser[]>([]);
  total = signal(0);
  page = signal(1);
  pageSize = 20;
  loading = signal(true);
  searchQuery = '';
  statusFilter = '';

  showForm = signal(false);
  editing: AdminUser | null = null;
  form = this.emptyForm();
  formError = signal('');
  saving = signal(false);
  deleteTarget = signal<AdminUser | null>(null);

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    let params = new HttpParams().set('page', this.page()).set('size', this.pageSize);
    if (this.searchQuery) params = params.set('search', this.searchQuery);
    if (this.statusFilter) params = params.set('status', this.statusFilter);
    this.http.get<PaginatedUsers>(`${API_ENDPOINTS.ADMIN}/users`, { params }).subscribe({
      next: (r) => { this.users.set(r.items); this.total.set(r.total); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  onSearch(): void { this.page.set(1); this.load(); }
  prevPage(): void { if (this.page() > 1) { this.page.update(p => p - 1); this.load(); } }
  nextPage(): void { if (this.page() * this.pageSize < this.total()) { this.page.update(p => p + 1); this.load(); } }

  openForm(user: AdminUser | null): void {
    this.editing = user;
    this.form = user ? { name: user.name, email: user.email, farm_name: user.farm_name, role: user.role, status: user.status, password: '' } : this.emptyForm();
    this.formError.set('');
    this.showForm.set(true);
  }

  submit(): void {
    if (!this.form.name || !this.form.farm_name) { this.formError.set('Name and farm name are required.'); return; }
    if (!this.editing && (!this.form.email || !this.form.password)) { this.formError.set('Email and password are required.'); return; }
    this.saving.set(true);
    this.formError.set('');
    const call = this.editing
      ? this.http.patch(`${API_ENDPOINTS.ADMIN}/users/${this.editing.id}`, { name: this.form.name, farm_name: this.form.farm_name, role: this.form.role, status: this.form.status })
      : this.http.post(`${API_ENDPOINTS.ADMIN}/users`, { name: this.form.name, email: this.form.email, farm_name: this.form.farm_name, role: this.form.role, password: this.form.password });
    call.subscribe({
      next: () => { this.saving.set(false); this.showForm.set(false); this.load(); },
      error: (err) => { this.saving.set(false); this.formError.set(err?.error?.detail || 'An error occurred.'); },
    });
  }

  confirmDelete(user: AdminUser): void { this.deleteTarget.set(user); }
  doDelete(): void {
    const u = this.deleteTarget();
    if (!u) return;
    this.saving.set(true);
    this.http.delete(`${API_ENDPOINTS.ADMIN}/users/${u.id}`).subscribe({
      next: () => { this.saving.set(false); this.deleteTarget.set(null); this.load(); },
      error: () => this.saving.set(false),
    });
  }

  initials(name: string): string { return name.split(' ').slice(0, 2).map(w => w[0]?.toUpperCase()).join(''); }
  private emptyForm() { return { name: '', email: '', farm_name: '', role: 'user', status: 'active', password: '' }; }

  statusClass(status: string): string {
    switch (status) {
      case 'active':    return 'bg-green-50 text-green-700 border border-green-200';
      case 'suspended': return 'bg-red-50 text-red-600 border border-red-200';
      case 'cancelled': return 'bg-gray-100 text-gray-500';
      case 'pending':   return 'bg-amber-50 text-amber-700 border border-amber-200';
      default:          return 'bg-gray-100 text-gray-500';
    }
  }
}
