import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { API_ENDPOINTS } from '../core/enums/api.endpoints';

interface RevenuePoint { month: string; amount: number; new_customers: number; }

@Component({
  selector: 'app-admin-revenue',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex-1 p-6 bg-gray-50 min-h-screen space-y-6">

      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-bold text-gray-900">Revenue Analytics</h2>
          <p class="text-sm text-gray-500 mt-0.5">Financial performance and growth metrics.</p>
        </div>
        <select class="h-9 px-3 rounded-lg border border-gray-200 bg-white text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500">
          <option>Last 12 Months</option>
          <option>Last 6 Months</option>
          <option>Last 3 Months</option>
        </select>
      </div>

      @if (loading()) {
        <div class="flex justify-center py-20">
          <svg class="animate-spin h-8 w-8 text-green-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>
        </div>
      }

      @if (!loading()) {
        <!-- KPI Cards -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white rounded-xl border border-gray-200 p-5">
            <div class="flex items-center justify-between mb-2">
              <p class="text-sm text-gray-500">Period Revenue</p>
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            </div>
            <p class="text-2xl font-bold text-gray-900">\${{ totalRevenue() | number:'1.0-0' }}</p>
            <p class="text-xs text-gray-500 mt-1">Over selected 12 months</p>
          </div>
          <div class="bg-white rounded-xl border border-gray-200 p-5">
            <div class="flex items-center justify-between mb-2">
              <p class="text-sm text-gray-500">MoM Growth</p>
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
            </div>
            <p class="text-2xl font-bold text-gray-900">+{{ momGrowth() | number:'1.1-1' }}%</p>
            <p class="text-xs text-gray-500 mt-1">Comparing last 2 months</p>
          </div>
          <div class="bg-white rounded-xl border border-gray-200 p-5">
            <div class="flex items-center justify-between mb-2">
              <p class="text-sm text-gray-500">New Customers</p>
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>
            </div>
            <p class="text-2xl font-bold text-gray-900">{{ totalCustomers() }}</p>
            <p class="text-xs text-gray-500 mt-1">Over selected period</p>
          </div>
          <div class="bg-white rounded-xl border border-gray-200 p-5">
            <div class="flex items-center justify-between mb-2">
              <p class="text-sm text-gray-500">Customer Churn</p>
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="23" y1="11" x2="17" y2="11"/></svg>
            </div>
            <p class="text-2xl font-bold text-gray-900">6</p>
            <p class="text-xs text-gray-500 mt-1">Net users: {{ totalCustomers() - 6 }}</p>
          </div>
        </div>

        <!-- Chart -->
        <div class="bg-white rounded-xl border border-gray-200 p-5">
          <h3 class="text-base font-semibold text-gray-900">Revenue & Acquisition Trends</h3>
          <p class="text-sm text-gray-400 mb-5">Monthly recurring revenue vs new customer acquisition</p>

          @if (data().length > 0) {
            <div class="relative">
              <svg viewBox="0 0 680 280" class="w-full" xmlns="http://www.w3.org/2000/svg">

                <!-- Grid lines -->
                @for (grid of yGridLines; track grid.label) {
                  <line [attr.x1]="pl" [attr.x2]="pl + cw"
                    [attr.y1]="barY(grid.value)" [attr.y2]="barY(grid.value)"
                    stroke="#e5e7eb" stroke-width="1" stroke-dasharray="4 3"/>
                  <!-- Left Y label -->
                  <text [attr.x]="pl - 8" [attr.y]="barY(grid.value) + 4"
                    text-anchor="end" font-size="10" fill="#9ca3af">\${{ grid.label }}</text>
                  <!-- Right Y label (customers) -->
                  <text [attr.x]="pl + cw + 8" [attr.y]="lineY(grid.customers) + 4"
                    text-anchor="start" font-size="10" fill="#9ca3af">{{ grid.customers }}</text>
                }

                <!-- Bars -->
                @for (point of data(); track point.month; let i = $index) {
                  <rect
                    [attr.x]="barX(i) - barW / 2"
                    [attr.y]="barY(point.amount)"
                    [attr.width]="barW"
                    [attr.height]="pt + ch - barY(point.amount)"
                    fill="#22c55e" rx="3"/>
                  <!-- X label -->
                  <text [attr.x]="barX(i)" [attr.y]="pt + ch + 18"
                    text-anchor="middle" font-size="10" fill="#9ca3af">{{ point.month }}</text>
                }

                <!-- Orange customer line -->
                <polyline [attr.points]="linePoints()"
                  fill="none" stroke="#f59e0b" stroke-width="2.5"
                  stroke-linecap="round" stroke-linejoin="round"/>

                <!-- Dots on line -->
                @for (point of data(); track point.month; let i = $index) {
                  <circle [attr.cx]="barX(i)" [attr.cy]="lineY(point.new_customers)"
                    r="4" fill="#f59e0b" stroke="white" stroke-width="1.5"/>
                }

              </svg>
            </div>

            <!-- Legend -->
            <div class="flex items-center gap-6 mt-1">
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 rounded-sm bg-green-500"></div>
                <span class="text-xs text-gray-500">Monthly Revenue</span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 rounded-full bg-amber-400"></div>
                <span class="text-xs text-gray-500">New Customers</span>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class AdminRevenueComponent implements OnInit {
  private http = inject(HttpClient);
  data = signal<RevenuePoint[]>([]);
  loading = signal(true);

  // Chart constants
  readonly pl = 52; readonly pt = 10; readonly cw = 580; readonly ch = 220;
  readonly barW = 32;
  readonly yMax = 9000;
  readonly custMax = 10;

  readonly yGridLines = [
    { value: 8000, label: '8k', customers: 8 },
    { value: 6000, label: '6k', customers: 6 },
    { value: 4000, label: '4k', customers: 4 },
    { value: 2000, label: '2k', customers: 2 },
    { value: 0,    label: '0k', customers: 0 },
  ];

  barX(i: number): number {
    const n = this.data().length;
    return this.pl + (n > 1 ? (i / (n - 1)) * this.cw : this.cw / 2);
  }
  barY(value: number): number { return this.pt + this.ch - (value / this.yMax) * this.ch; }
  lineY(value: number): number { return this.pt + this.ch - (value / this.custMax) * this.ch; }

  linePoints(): string {
    return this.data().map((p, i) => `${this.barX(i)},${this.lineY(p.new_customers)}`).join(' ');
  }

  totalRevenue(): number { return this.data().reduce((s, p) => s + p.amount, 0); }
  totalCustomers(): number { return this.data().reduce((s, p) => s + p.new_customers, 0); }
  momGrowth(): number {
    const d = this.data();
    if (d.length < 2) return 0;
    const last = d[d.length - 1].amount;
    const prev = d[d.length - 2].amount;
    return prev > 0 ? ((last - prev) / prev) * 100 : 0;
  }

  ngOnInit(): void {
    this.http.get<RevenuePoint[]>(`${API_ENDPOINTS.ADMIN}/revenue`).subscribe({
      next: (d) => { this.data.set(d); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }
}
