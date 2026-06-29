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
            <div card-title>Payment Method</div>
            <div card-description>Primary card on file</div>
            <div class="mt-6 bg-gray-50 p-4 rounded-lg border border-gray-200 flex items-center gap-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-blue-600"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>
              <div class="flex-1">
                <div class="font-medium text-sm">Visa ending in 4242</div>
                <div class="text-xs text-gray-500">Expires 12/26</div>
              </div>
              <app-button [variant]="'outline'" [size]="'sm'">Update</app-button>
            </div>
          </app-card>
        </div>

        @if (subscription()?.invoices?.length) {
          <app-card>
            <div card-title>Invoice History</div>
            <div card-description>Recent payments</div>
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
                  <app-button [size]="'sm'" [variant]="'outline'">Receipt</app-button>
                </div>
              }
            </div>
          </app-card>
        }
      }

      @if (!loading() && !subscription()) {
        <app-card>
          <div card-title>No Active Subscription</div>
          <div card-description>Choose a plan below to get started</div>
        </app-card>
      }

      <div>
        <h3 class="text-xl font-semibold mb-4">Available Plans</h3>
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
      </div>
    </div>
  `,
})
export class BillingComponent implements OnInit {
  private billingService = inject(BillingService);

  subscription = signal<Subscription | null>(null);
  plans = signal<BillingPlan[]>([]);
  loading = signal(true);

  ngOnInit(): void {
    this.billingService.getSubscription().subscribe({
      next: (sub) => {
        this.subscription.set(sub);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });

    this.billingService.getPlans().subscribe({
      next: (plans) => this.plans.set(plans),
      error: (err) => console.error(err),
    });
  }

  sensorPercent(): number {
    const sub = this.subscription();
    if (!sub || sub.sensors_limit === 0) return 0;
    return (sub.sensors_used / sub.sensors_limit) * 100;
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
