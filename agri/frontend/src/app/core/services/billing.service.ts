import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_ENDPOINTS } from '../enums/api.endpoints';
import { BillingPlan, Subscription } from '../interfaces/billing.interface';

@Injectable({ providedIn: 'root' })
export class BillingService {
  private http = inject(HttpClient);

  getPlans(): Observable<BillingPlan[]> {
    return this.http.get<BillingPlan[]>(`${API_ENDPOINTS.BILLING}/plans`);
  }

  getSubscription(): Observable<Subscription | null> {
    return this.http.get<Subscription | null>(`${API_ENDPOINTS.BILLING}/subscription`);
  }
}
