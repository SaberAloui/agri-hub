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
  templateUrl: './admin-overview.component.html',
  styleUrl: './admin-overview.component.css',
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
