import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { API_ENDPOINTS } from '../core/enums/api.endpoints';

interface Stats {
  total_users: number; active_users: number; suspended_users: number;
  total_sensors: number; avg_sensors_per_user: number;
  active_subscriptions: number; total_revenue: number;
  mrr: number; mrr_change: number; churn_rate: number;
}
interface PlanDist { plan_name: string; user_count: number; revenue: number; sensor_limit: number; max_users: number; }
interface Activity { id: string; user_name: string; action: string; timestamp: string; }

@Component({
  selector: 'app-admin-overview',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex-1 p-6 bg-gray-50 min-h-screen space-y-6">

      <div>
        <h2 class="text-2xl font-bold text-gray-900">Platform Overview</h2>
        <p class="text-sm text-gray-500 mt-0.5">Platform-wide key performance indicators.</p>
      </div>

      @if (loading()) {
        <div class="flex justify-center py-20">
          <svg class="animate-spin h-8 w-8 text-green-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>
        </div>
      }

      @if (!loading() && stats()) {
        <!-- KPI Cards -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">

          <div class="bg-white rounded-xl border border-gray-200 p-5">
            <div class="flex items-center justify-between mb-2">
              <p class="text-sm text-gray-500">Monthly Revenue</p>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            </div>
            <p class="text-2xl font-bold text-gray-900">\${{ stats()!.mrr | number:'1.0-0' }}</p>
            <p class="text-xs text-green-600 mt-1 flex items-center gap-1">
              <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
              +{{ stats()!.mrr_change }}% from last month
            </p>
          </div>

          <div class="bg-white rounded-xl border border-gray-200 p-5">
            <div class="flex items-center justify-between mb-2">
              <p class="text-sm text-gray-500">Total Users</p>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            </div>
            <p class="text-2xl font-bold text-gray-900">{{ stats()!.total_users }}</p>
            <p class="text-xs text-gray-500 mt-1">{{ stats()!.active_users }} active • {{ stats()!.suspended_users }} suspended</p>
          </div>

          <div class="bg-white rounded-xl border border-gray-200 p-5">
            <div class="flex items-center justify-between mb-2">
              <p class="text-sm text-gray-500">Active Sensors</p>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
            </div>
            <p class="text-2xl font-bold text-gray-900">{{ stats()!.total_sensors }}</p>
            <p class="text-xs text-gray-500 mt-1">Avg {{ stats()!.avg_sensors_per_user }} per user</p>
          </div>

          <div class="bg-white rounded-xl border border-gray-200 p-5">
            <div class="flex items-center justify-between mb-2">
              <p class="text-sm text-gray-500">Churn Rate</p>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            </div>
            <p class="text-2xl font-bold text-gray-900">{{ stats()!.churn_rate }}%</p>
            <p class="text-xs text-gray-500 mt-1">Monthly user churn</p>
          </div>
        </div>

        <!-- Plan Distribution + Activity -->
        <div class="grid lg:grid-cols-2 gap-4">

          <!-- Plan Distribution -->
          <div class="bg-white rounded-xl border border-gray-200 p-5">
            <h3 class="text-sm font-semibold text-gray-900">Plan Distribution</h3>
            <p class="text-xs text-gray-400 mb-5">User count and revenue by plan</p>
            <div class="space-y-4">
              @for (plan of planDist(); track plan.plan_name) {
                <div class="flex items-center gap-4">
                  <span class="w-24 text-sm text-gray-700 font-medium">{{ plan.plan_name }}</span>
                  <div class="flex-1 bg-gray-100 rounded-full h-2">
                    <div class="bg-green-500 h-2 rounded-full transition-all"
                      [style.width.%]="plan.max_users > 0 ? (plan.user_count / plan.max_users) * 100 : 0"></div>
                  </div>
                  <span class="w-14 text-xs text-gray-500 text-right">{{ plan.user_count }} users</span>
                  <span class="w-14 text-xs font-semibold text-gray-800 text-right">\${{ plan.revenue | number:'1.0-0' }}</span>
                </div>
              }
              @empty {
                <p class="text-sm text-gray-400">No plan data available.</p>
              }
            </div>
          </div>

          <!-- Recent Activity -->
          <div class="bg-white rounded-xl border border-gray-200 p-5">
            <h3 class="text-sm font-semibold text-gray-900">Recent Activity</h3>
            <p class="text-xs text-gray-400 mb-4">Latest platform events</p>
            <div class="space-y-4">
              @for (entry of activity(); track entry.id) {
                <div class="flex items-start gap-3">
                  <span class="mt-1.5 w-2 h-2 rounded-full bg-green-500 flex-shrink-0"></span>
                  <div>
                    <p class="text-sm text-gray-800">{{ entry.action }}</p>
                    <p class="text-xs text-gray-400 mt-0.5">{{ entry.user_name }} • {{ entry.timestamp | date:'MMM d, h:mm a' }}</p>
                  </div>
                </div>
              }
              @empty {
                <p class="text-sm text-gray-400">No recent activity.</p>
              }
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class AdminOverviewComponent implements OnInit {
  private http = inject(HttpClient);
  stats = signal<Stats | null>(null);
  planDist = signal<PlanDist[]>([]);
  activity = signal<Activity[]>([]);
  loading = signal(true);

  ngOnInit(): void {
    this.http.get<Stats>(`${API_ENDPOINTS.ADMIN}/stats`).subscribe({
      next: (s) => { this.stats.set(s); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
    this.http.get<PlanDist[]>(`${API_ENDPOINTS.ADMIN}/plan-distribution`).subscribe({
      next: (d) => this.planDist.set(d),
    });
    this.http.get<Activity[]>(`${API_ENDPOINTS.ADMIN}/activity`).subscribe({
      next: (a) => this.activity.set(a),
    });
  }
}
