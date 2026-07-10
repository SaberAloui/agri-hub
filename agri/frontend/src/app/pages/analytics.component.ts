import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnalyticsService, AnalyticsSummary, YieldDataPoint, ZonePerformance } from '../core/services/analytics.service';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './analytics.component.html',
  styleUrl: './analytics.component.css',
})
export class AnalyticsComponent implements OnInit {
  private analyticsService = inject(AnalyticsService);

  summary = signal<AnalyticsSummary | null>(null);
  yieldData = signal<YieldDataPoint[]>([]);
  zones = signal<ZonePerformance[]>([]);

  // Chart layout constants
  readonly chartLeft = 50;
  readonly chartTop = 10;
  readonly chartWidth = 490;
  readonly chartHeight = 210;
  readonly yMax = 1600;
  readonly yGridLines = [
    { value: 1600, label: '1600' },
    { value: 1200, label: '1200' },
    { value: 800,  label: '800'  },
    { value: 400,  label: '400'  },
    { value: 0,    label: '0'    },
  ];

  xPos(i: number): number {
    const n = this.yieldData().length;
    return this.chartLeft + (n > 1 ? (i / (n - 1)) * this.chartWidth : this.chartWidth / 2);
  }

  yPos(value: number): number {
    return this.chartTop + this.chartHeight - (value / this.yMax) * this.chartHeight;
  }

  actualPoints(): string {
    return this.yieldData().map((p, i) => `${this.xPos(i)},${this.yPos(p.actual)}`).join(' ');
  }

  forecastPoints(): string {
    return this.yieldData().map((p, i) => `${this.xPos(i)},${this.yPos(p.forecast)}`).join(' ');
  }

  heatmapCells(): { id: string; label: string; color: string; value: number }[] {
    const rows = ['A', 'B', 'C', 'D'];
    const cols = [1, 2, 3, 4];
    const zoneMap = new Map<string, string>();

    this.zones().forEach(z => {
      const letter = z.zone_name.replace('Zone ', '').trim().toUpperCase();
      zoneMap.set(letter, z.status);
    });

    const cells: { id: string; label: string; color: string; value: number }[] = [];
    rows.forEach(row => {
      const status = zoneMap.get(row) ?? (Math.random() > 0.4 ? 'good' : 'warning');
      cols.forEach(col => {
        cells.push({
          id: `${row}${col}`,
          label: `Zone ${row}${col}`,
          color: status === 'good' ? 'bg-green-500' : 'bg-amber-400',
          value: 0,
        });
      });
    });
    return cells;
  }

  ngOnInit(): void {
    this.analyticsService.getAnalyticsSummary().subscribe({
      next: (s) => this.summary.set(s),
    });
    this.analyticsService.getYieldTrend().subscribe({
      next: (d) => this.yieldData.set(d),
    });
    this.analyticsService.getZonePerformance().subscribe({
      next: (z) => this.zones.set(z),
    });
  }
}
