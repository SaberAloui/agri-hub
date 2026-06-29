export interface BillingPlan {
  id: string;
  name: string;
  price_monthly: number;
  price_yearly: number;
  features: string[];
  sensor_limit: number;
  is_popular: boolean;
}

export interface Invoice {
  id: string;
  amount: number;
  status: string;
  billing_date: string;
}

export interface Subscription {
  plan_id: string;
  plan_name: string;
  status: string;
  billing_cycle: string;
  next_billing_date: string;
  amount: number;
  sensors_used: number;
  sensors_limit: number;
  invoices: Invoice[];
}
