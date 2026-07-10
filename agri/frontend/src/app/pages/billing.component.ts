import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BillingService } from '../core/services/billing.service';
import { BillingPlan, Subscription } from '../core/interfaces/billing.interface';
import { CardComponent } from '../components/ui/card.component';
import { ButtonComponent } from '../components/ui/button.component';

@Component({
  selector: 'app-billing',
  standalone: true,
  imports: [CommonModule, CardComponent, ButtonComponent],
  templateUrl: './billing.component.html',
  styleUrl: './billing.component.css',
})
export class BillingComponent implements OnInit {
  private billingService = inject(BillingService);

  subscription  = signal<Subscription | null>(null);
  plans         = signal<BillingPlan[]>([]);
  loading       = signal(true);
  plansLoading  = signal(true);

  ngOnInit(): void {
    this.billingService.getSubscription().subscribe({
      next: (sub) => {
        this.subscription.set(sub);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });

    this.billingService.getPlans().subscribe({
      next: (plans) => {
        this.plans.set(plans);
        this.plansLoading.set(false);
      },
      error: (err) => {
        console.error(err);
        this.plansLoading.set(false);
      },
    });
  }

  sensorPercent(): number {
    const sub = this.subscription();
    if (!sub || sub.sensors_limit === 0) return 0;
    return (sub.sensors_used / sub.sensors_limit) * 100;
  }

  openReceipt(inv: any): void {
    const sub = this.subscription();
    const receiptNo = inv.id.split('-')[0].toUpperCase();
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Receipt #${receiptNo}</title>
  <style>
    * { margin:0; padding:0; box-sizing:border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background:#f9fafb; display:flex; justify-content:center; padding:40px 16px; }
    .receipt { background:#fff; border-radius:12px; box-shadow:0 4px 24px rgba(0,0,0,.08); width:100%; max-width:520px; overflow:hidden; }
    .header { background:#16a34a; padding:28px 32px; color:#fff; }
    .header h1 { font-size:22px; font-weight:700; letter-spacing:-.3px; }
    .header p { font-size:13px; opacity:.85; margin-top:4px; }
    .badge { display:inline-block; margin-top:12px; background:rgba(255,255,255,.2); border-radius:20px; padding:3px 12px; font-size:12px; font-weight:600; }
    .body { padding:28px 32px; }
    .row { display:flex; justify-content:space-between; align-items:center; padding:10px 0; border-bottom:1px solid #f0f0f0; font-size:14px; }
    .row:last-child { border-bottom:none; }
    .label { color:#6b7280; }
    .value { font-weight:600; color:#111827; text-align:right; }
    .total { background:#f0fdf4; border-radius:8px; padding:14px 16px; margin-top:16px; display:flex; justify-content:space-between; align-items:center; }
    .total .label { font-size:15px; font-weight:600; color:#15803d; }
    .total .amount { font-size:22px; font-weight:800; color:#15803d; }
    .status-paid { color:#16a34a; background:#dcfce7; border-radius:20px; padding:2px 10px; font-size:12px; font-weight:700; }
    .footer { background:#f9fafb; border-top:1px solid #f0f0f0; padding:16px 32px; font-size:12px; color:#9ca3af; text-align:center; }
    .print-btn { display:block; width:100%; margin:20px 0 0; padding:12px; background:#16a34a; color:#fff; border:none; border-radius:8px; font-size:14px; font-weight:600; cursor:pointer; }
    @media print { .print-btn { display:none; } body { background:#fff; padding:0; } .receipt { box-shadow:none; border-radius:0; } }
  </style>
</head>
<body>
  <div class="receipt">
    <div class="header">
      <h1>AgriHub</h1>
      <p>Smart Farm Monitoring Platform</p>
      <span class="badge">&#10003; Payment Confirmed</span>
    </div>
    <div class="body">
      <div class="row"><span class="label">Receipt No.</span><span class="value">#${receiptNo}</span></div>
      <div class="row"><span class="label">Date</span><span class="value">${new Date(inv.billing_date).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})}</span></div>
      <div class="row"><span class="label">Plan</span><span class="value">${sub?.plan_name ?? ''}</span></div>
      <div class="row"><span class="label">Billing Cycle</span><span class="value">${(sub?.billing_cycle ?? '').charAt(0).toUpperCase() + (sub?.billing_cycle ?? '').slice(1)}</span></div>
      <div class="row"><span class="label">Status</span><span class="value"><span class="status-paid">${inv.status.toUpperCase()}</span></span></div>
      <div class="total">
        <span class="label">Total Paid</span>
        <span class="amount">$${Number(inv.amount).toFixed(2)}</span>
      </div>
      <button class="print-btn" onclick="window.print()">&#128438; Print Receipt</button>
    </div>
    <div class="footer">Thank you for using AgriHub &mdash; agrihub.com</div>
  </div>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'width=600,height=700');
  }

  invoiceStatusClass(status: string): string {
    switch (status) {
      case 'paid': return 'text-green-600';
      case 'pending': return 'text-amber-600';
      case 'failed': return 'text-red-600';
      default: return 'text-gray-600';
    }
  }
}
