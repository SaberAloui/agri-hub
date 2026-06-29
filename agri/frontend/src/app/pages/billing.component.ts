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
  template: `
    <div class="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <div class="flex items-center justify-between">
        <h2 class="text-3xl font-bold tracking-tight">Billing &amp; Subscriptions</h2>
        <app-button>Upgrade Plan</app-button>
      </div>

      @if (loading()) {
        <div class="flex items-center justify-center h-40">
          <svg class="animate-spin h-8 w-8 text-green-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
          </svg>
        </div>
      }

      @if (!loading() && subscription()) {
        <div class="grid gap-4 md:grid-cols-2">
          <app-card>
            <div card-title>Current Plan &mdash; {{ subscription()?.plan_name }}</div>
            <div card-description>
              <span [class]="subscription()?.status === 'active' ? 'text-green-600 font-medium' : 'text-red-600 font-medium'">
                {{ subscription()?.status | titlecase }}
              </span>
              &middot; {{ subscription()?.billing_cycle | titlecase }} billing
            </div>
            <div class="text-4xl font-extrabold mt-4">
              {{ subscription()?.amount | currency:'USD':'symbol':'1.0-0' }}<span class="text-sm font-normal text-gray-500">/{{ subscription()?.billing_cycle === 'monthly' ? 'mo' : 'yr' }}</span>
            </div>
            <p class="text-xs text-gray-500 mt-2">
              Next payment on {{ subscription()?.next_billing_date | date:'mediumDate' }}
            </p>
            <p class="text-xs text-gray-500 mt-1">
              {{ subscription()?.sensors_used }} / {{ subscription()?.sensors_limit }} sensors used
            </p>
            <div class="mt-4">
              <div class="w-full bg-gray-100 rounded-full h-2">
                <div class="bg-green-500 h-2 rounded-full transition-all" [style.width.%]="sensorPercent()"></div>
              </div>
            </div>
            <div class="mt-6 flex gap-2" card-footer>
              <app-button>Manage Subscription</app-button>
              <app-button [variant]="'destructive'">Cancel Plan</app-button>
            </div>
          </app-card>

          <app-card>
            <div card-title>Invoice History</div>
            <div card-description>Recent payments</div>
            @if (subscription()?.invoices?.length) {
              <div class="mt-4 divide-y divide-gray-100">
                @for (inv of subscription()?.invoices; track inv.id) {
                  <div class="flex items-center py-3 gap-4">
                    <div class="flex-1">
                      <p class="text-sm font-medium">{{ inv.billing_date | date:'mediumDate' }}</p>
                      <p class="text-xs text-gray-500">{{ subscription()?.plan_name }}</p>
                    </div>
                    <span [class]="invoiceStatusClass(inv.status)" class="text-sm font-semibold">
                      {{ inv.status | titlecase }} ({{ inv.amount | currency:'USD':'symbol':'1.2-2' }})
                    </span>
                    <app-button [size]="'sm'" [variant]="'outline'" (click)="openReceipt(inv)">Receipt</app-button>
                  </div>
                }
              </div>
            } @else {
              <p class="mt-4 text-sm text-gray-400">No invoices yet.</p>
            }
          </app-card>
        </div>
      }

      @if (!loading() && !subscription()) {
        <app-card>
          <div card-title>No Active Subscription</div>
          <div card-description>Choose a plan below to get started</div>
        </app-card>
      }

      <div>
        <h3 class="text-xl font-semibold mb-4">Available Plans</h3>

        @if (plansLoading()) {
          <div class="flex items-center justify-center h-40">
            <svg class="animate-spin h-8 w-8 text-green-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
            </svg>
          </div>
        }

        @if (!plansLoading()) {
        <div class="grid gap-4 md:grid-cols-3">
          @for (plan of plans(); track plan.id) {
            <div class="relative rounded-xl bg-white p-6 shadow-sm flex flex-col"
                 [class.border-2]="plan.is_popular"
                 [class.border]="!plan.is_popular"
                 [class.border-green-500]="plan.is_popular"
                 [class.border-gray-200]="!plan.is_popular">
              @if (plan.is_popular) {
                <div class="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span class="bg-green-600 text-white text-xs font-semibold px-3 py-1 rounded-full">Most Popular</span>
                </div>
              }
              <div class="mb-4">
                <h4 class="text-lg font-bold">{{ plan.name }}</h4>
                <div class="mt-2">
                  <span class="text-3xl font-extrabold">{{ plan.price_monthly | currency:'USD':'symbol':'1.0-0' }}</span>
                  <span class="text-sm text-gray-500">/mo</span>
                </div>
                <p class="text-xs text-gray-400 mt-1">{{ plan.price_yearly | currency:'USD':'symbol':'1.0-0' }}/yr</p>
              </div>
              <ul class="space-y-2 mb-6 flex-1">
                @for (feature of plan.features; track feature) {
                  <li class="flex items-center gap-2 text-sm text-gray-600">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="text-green-500 flex-shrink-0"><polyline points="20 6 9 17 4 12"/></svg>
                    {{ feature }}
                  </li>
                }
              </ul>
              <app-button [variant]="plan.is_popular ? 'default' : 'outline'" class="w-full mt-auto">
                {{ subscription()?.plan_name === plan.name ? 'Current Plan' : 'Choose Plan' }}
              </app-button>
            </div>
          }
        </div>
        }
      </div>
    </div>
  `,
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
