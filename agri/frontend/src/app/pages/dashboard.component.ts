import { Component, inject, signal, computed, OnInit } from '@angular/core';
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
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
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

  yieldChartData = computed(() => {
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
  });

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
