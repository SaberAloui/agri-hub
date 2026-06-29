import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AnalyticsService, DashboardSummary, YieldDataPoint } from '../core/services/analytics.service';
import { CardComponent } from '../components/ui/card.component';
import { ButtonComponent } from '../components/ui/button.component';
import { ChartComponent } from '../components/ui/chart.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, CardComponent, ButtonComponent, ChartComponent, RouterModule],
  template: `
    <div class="flex-1 space-y-5 p-4 md:p-8 pt-6">
      <div class="flex items-center justify-between">
        <h2 class="text-3xl font-bold tracking-tight text-gray-900">Dashboard</h2>
        <div class="flex items-center gap-2">
          <app-button [variant]="'outline'">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mr-2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
            Download Report
          </app-button>
        </div>
      </div>

      @if (loading()) {
        <div class="flex items-center justify-center h-40">
          <svg class="animate-spin h-8 w-8 text-green-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
          </svg>
        </div>
      }

      @if (!loading() && data()) {
        <div class="grid gap-4 grid-cols-2 md:grid-cols-4">
          <div class="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <div class="flex items-center justify-between mb-3">
              <p class="text-sm font-medium text-gray-600">Total Sensors</p>
              <div class="p-2 bg-blue-50 rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-blue-600"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
              </div>
            </div>
            <p class="text-2xl font-bold text-gray-900">{{ data()?.total_sensors }}</p>
            <p class="text-xs text-green-600 font-medium mt-1">{{ data()?.active_sensors }} active</p>
          </div>

          <div class="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <div class="flex items-center justify-between mb-3">
              <p class="text-sm font-medium text-gray-600">Acres Monitored</p>
              <div class="p-2 bg-green-50 rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-green-600"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
              </div>
            </div>
            <p class="text-2xl font-bold text-gray-900">{{ data()?.acres_monitored }}</p>
            <p class="text-xs text-gray-400 mt-1">+20 since last month</p>
          </div>

          <div class="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <div class="flex items-center justify-between mb-3">
              <p class="text-sm font-medium text-gray-600">Crop Health</p>
              <div class="p-2 bg-emerald-50 rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-emerald-600"><path d="M7 20h10"/><path d="M10 20c5.5-1.5 7-8 7-12-2.5 0-7 2.5-7 12Z"/><path d="M10.5 20c-1.5-5.5-5.5-8-8-10 2 0 8 1.5 8 10Z"/></svg>
              </div>
            </div>
            <p class="text-2xl font-bold text-gray-900">{{ data()?.crop_health_score }}%</p>
            <p class="text-xs text-green-600 font-medium mt-1">+2% from yesterday</p>
          </div>

          <div class="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <div class="flex items-center justify-between mb-3">
              <p class="text-sm font-medium text-gray-600">Active Alerts</p>
              <div class="p-2 bg-red-50 rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-red-600"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
              </div>
            </div>
            <p class="text-2xl font-bold text-red-600">{{ data()?.alerts_count }}</p>
            <p class="text-xs text-gray-400 mt-1">Requires attention</p>
          </div>
        </div>

        <div class="grid gap-4 md:grid-cols-7">
          <app-card class="md:col-span-4">
            <div card-title>Yield Forecasting</div>
            <div card-description>Monthly actual vs. forecast (t/ha)</div>
            <div class="h-72 w-full mt-4">
              <app-chart [type]="'bar'" [data]="yieldChartData()"></app-chart>
            </div>
          </app-card>

          <app-card class="md:col-span-3">
            <div card-title>Recent Alerts</div>
            <div card-description>Unresolved sensor warnings</div>
            <div class="space-y-3 mt-4">
              @for (alert of data()?.recent_alerts; track alert.id) {
                <div class="flex items-start gap-3 rounded-lg border border-gray-100 p-3 hover:bg-gray-50 transition-colors">
                  <div [class]="alertIconClass(alert.severity)" class="rounded-full p-1.5 flex-shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-medium text-gray-900 truncate">{{ alert.message }}</p>
                    <p class="text-xs text-gray-500 mt-0.5">{{ alert.sensor_name }} &middot; {{ alert.timestamp | date:'shortTime' }}</p>
                  </div>
                  <span [class]="severityBadgeClass(alert.severity)" class="text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0">
                    {{ alert.severity | titlecase }}
                  </span>
                </div>
              }
              @empty {
                <p class="text-sm text-gray-400 text-center py-6">No active alerts.</p>
              }
            </div>
          </app-card>
        </div>

        <!-- Quick Stats Row -->
        <div class="grid gap-4 md:grid-cols-3">
          <div class="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4">
            <div class="p-3 bg-sky-50 rounded-xl">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-sky-600"><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/></svg>
            </div>
            <div>
              <p class="text-sm text-gray-500">Last Rainfall</p>
              <p class="text-xl font-bold">{{ data()?.last_rainfall_mm }} mm</p>
            </div>
          </div>
          <div class="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4">
            <div class="p-3 bg-violet-50 rounded-xl">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-violet-600"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            </div>
            <div>
              <p class="text-sm text-gray-500">Next Irrigation</p>
              <p class="text-xl font-bold">{{ data()?.next_irrigation_hours }}h</p>
            </div>
          </div>
          <div class="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4">
            <div class="p-3 bg-orange-50 rounded-xl">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-orange-600"><path d="M2 20h20"/><path d="m5 20-3-8 8 2 2-8 2 8 8-2-3 8"/></svg>
            </div>
            <div>
              <p class="text-sm text-gray-500">Active Sensors</p>
              <p class="text-xl font-bold">{{ data()?.active_sensors }} / {{ data()?.total_sensors }}</p>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  private analyticsService = inject(AnalyticsService);

  data = signal<DashboardSummary | null>(null);
  yieldPoints = signal<YieldDataPoint[]>([]);
  loading = signal(true);

  ngOnInit(): void {
    this.analyticsService.getDashboardSummary().subscribe({
      next: (res) => {
        this.data.set(res);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });

    this.analyticsService.getYieldTrend().subscribe({
      next: (points) => this.yieldPoints.set(points),
      error: (err) => console.error(err),
    });
  }

  yieldChartData(): any {
    const points = this.yieldPoints();
    return {
      labels: points.map((p) => p.month),
      datasets: [
        {
          label: 'Actual Yield',
          data: points.map((p) => p.actual),
          backgroundColor: 'rgba(59, 130, 246, 0.8)',
        },
        {
          label: 'Forecast',
          data: points.map((p) => p.forecast),
          backgroundColor: 'rgba(167, 243, 208, 0.8)',
        },
      ],
    };
  }

  alertIconClass(severity: string): string {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-600';
      case 'high': return 'bg-orange-100 text-orange-600';
      case 'medium': return 'bg-amber-100 text-amber-600';
      default: return 'bg-blue-100 text-blue-600';
    }
  }

  severityBadgeClass(severity: string): string {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-700';
      case 'high': return 'bg-orange-100 text-orange-700';
      case 'medium': return 'bg-amber-100 text-amber-700';
      default: return 'bg-blue-100 text-blue-700';
    }
  }
}
