import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { API_ENDPOINTS } from '../core/enums/api.endpoints';

interface RevenuePoint { month: string; amount: number; new_customers: number; }

@Component({
  selector: 'app-admin-revenue',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-revenue.component.html',
  styleUrl: './admin-revenue.component.css',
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
