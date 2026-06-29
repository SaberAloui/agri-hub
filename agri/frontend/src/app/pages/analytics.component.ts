import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnalyticsService, AnalyticsSummary, YieldDataPoint, ZonePerformance } from '../core/services/analytics.service';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex-1 space-y-6 p-6 bg-gray-50 min-h-screen">

      <!-- Header -->
      <div>
        <h2 class="text-2xl font-bold text-gray-900">Analytics & Yield</h2>
        <p class="text-sm text-gray-500 mt-0.5">Performance metrics, yield projections, and zone analysis.</p>
      </div>

      <!-- KPI Cards -->
      @if (summary()) {
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">

          <div class="bg-white rounded-xl border border-gray-200 p-5">
            <p class="text-sm text-gray-500">Projected Yield</p>
            <p class="text-3xl font-bold text-gray-900 mt-1">
              {{ summary()!.projected_yield | number:'1.0-0' }}
              <span class="text-base font-normal text-gray-400">tons/ha</span>
            </p>
            <p class="text-xs text-green-600 mt-1.5 flex items-center gap-1">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
              {{ summary()!.projected_yield_change }}% vs last season
            </p>
          </div>

          <div class="bg-white rounded-xl border border-gray-200 p-5">
            <p class="text-sm text-gray-500">Water Efficiency</p>
            <p class="text-3xl font-bold text-gray-900 mt-1">
              {{ summary()!.water_efficiency | number:'1.1-1' }}
              <span class="text-base font-normal text-gray-400">%</span>
            </p>
            <p class="text-xs text-green-600 mt-1.5 flex items-center gap-1">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
              {{ summary()!.water_efficiency_change }}% vs last month
            </p>
          </div>

          <div class="bg-white rounded-xl border border-gray-200 p-5">
            <p class="text-sm text-gray-500">NDVI Index</p>
            <p class="text-3xl font-bold text-gray-900 mt-1">
              {{ summary()!.ndvi_index | number:'1.2-2' }}
            </p>
            <p class="text-xs text-green-600 mt-1.5 flex items-center gap-1">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
              {{ summary()!.ndvi_change }}% avg change
            </p>
          </div>

          <div class="bg-white rounded-xl border border-gray-200 p-5">
            <p class="text-sm text-gray-500">Soil Health</p>
            <p class="text-3xl font-bold text-gray-900 mt-1">
              {{ summary()!.soil_health_score | number:'1.1-1' }}
              <span class="text-base font-normal text-gray-400">/100</span>
            </p>
            <p class="text-xs text-gray-400 mt-1.5">Optimal range</p>
          </div>

        </div>
      }

      <!-- Chart + Heatmap -->
      <div class="grid lg:grid-cols-3 gap-4">

        <!-- Yield Trend Chart -->
        <div class="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5">
          <h3 class="text-sm font-semibold text-gray-800 mb-4">Yield Trend & Forecast</h3>

          @if (yieldData().length > 0) {
            <svg [attr.viewBox]="'0 0 560 260'" class="w-full" xmlns="http://www.w3.org/2000/svg">

              <!-- Grid lines + Y-axis labels -->
              @for (grid of yGridLines; track grid.value) {
                <line [attr.x1]="chartLeft" [attr.x2]="chartLeft + chartWidth"
                  [attr.y1]="yPos(grid.value)" [attr.y2]="yPos(grid.value)"
                  stroke="#e5e7eb" stroke-width="1" stroke-dasharray="4 3"/>
                <text [attr.x]="chartLeft - 8" [attr.y]="yPos(grid.value) + 4"
                  text-anchor="end" class="text-xs" font-size="11" fill="#9ca3af">{{ grid.label }}</text>
              }

              <!-- X-axis labels -->
              @for (point of yieldData(); track point.month; let i = $index) {
                <text [attr.x]="xPos(i)" [attr.y]="chartTop + chartHeight + 18"
                  text-anchor="middle" font-size="11" fill="#9ca3af">{{ point.month }}</text>
              }

              <!-- Forecast line (dashed) -->
              <polyline
                [attr.points]="forecastPoints()"
                fill="none" stroke="#86efac" stroke-width="2"
                stroke-dasharray="6 4" stroke-linecap="round" stroke-linejoin="round"/>

              <!-- Actual line (solid) -->
              <polyline
                [attr.points]="actualPoints()"
                fill="none" stroke="#16a34a" stroke-width="2.5"
                stroke-linecap="round" stroke-linejoin="round"/>

              <!-- Dots on actual line -->
              @for (point of yieldData(); track point.month; let i = $index) {
                <circle [attr.cx]="xPos(i)" [attr.cy]="yPos(point.actual)"
                  r="4" fill="white" stroke="#16a34a" stroke-width="2"/>
              }

            </svg>

            <!-- Legend -->
            <div class="flex items-center justify-center gap-6 mt-2">
              <div class="flex items-center gap-2">
                <div class="w-6 h-0.5 bg-green-600 rounded"></div>
                <span class="text-xs text-gray-500">Actual Yield</span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-6 border-t-2 border-dashed border-green-300"></div>
                <span class="text-xs text-gray-500">Forecast</span>
              </div>
            </div>
          } @else {
            <div class="flex items-center justify-center h-48">
              <svg class="animate-spin h-7 w-7 text-green-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
            </div>
          }
        </div>

        <!-- Zone Heatmap -->
        <div class="bg-white rounded-xl border border-gray-200 p-5">
          <h3 class="text-sm font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="3 11 22 2 13 21 11 13 3 11"/>
            </svg>
            Zone Heatmap
          </h3>

          <div class="grid grid-cols-4 gap-1.5">
            @for (cell of heatmapCells(); track cell.id) {
              <div [class]="cell.color"
                class="aspect-square rounded-md flex items-center justify-center text-white text-xs font-semibold cursor-pointer hover:opacity-90 transition-opacity"
                [title]="cell.label + ': ' + cell.value">
                {{ cell.id }}
              </div>
            }
          </div>

          <!-- Legend -->
          <div class="flex items-center gap-4 mt-4 pt-3 border-t border-gray-100">
            <div class="flex items-center gap-1.5">
              <div class="w-3 h-3 rounded-sm bg-green-500"></div>
              <span class="text-xs text-gray-500">Optimal</span>
            </div>
            <div class="flex items-center gap-1.5">
              <div class="w-3 h-3 rounded-sm bg-amber-400"></div>
              <span class="text-xs text-gray-500">Warning</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  `,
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
