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
  templateUrl: './admin-users.component.html',
  styleUrl: './admin-users.component.css',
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
