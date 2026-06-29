import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_ENDPOINTS } from '../enums/api.endpoints';

export interface DashboardSummary {
  active_sensors: number;
  total_sensors: number;
  alerts_count: number;
  acres_monitored: number;
  last_rainfall_mm: number;
  next_irrigation_hours: number;
  crop_health_score: number;
  recent_alerts: AlertSummary[];
}

export interface AlertSummary {
  id: string;
  sensor_id: string;
  sensor_name: string;
  message: string;
  severity: string;
  timestamp: string;
}

export interface AnalyticsSummary {
  projected_yield: number;
  projected_yield_change: number;
  water_efficiency: number;
  water_efficiency_change: number;
  ndvi_index: number;
  ndvi_change: number;
  soil_health_score: number;
}

export interface YieldDataPoint {
  month: string;
  actual: number;
  forecast: number;
}

export interface ZonePerformance {
  zone_id: string;
  zone_name: string;
  value: number;
  status: string;
}

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private http = inject(HttpClient);

  getDashboardSummary(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${API_ENDPOINTS.ANALYTICS}/dashboard`);
  }

  getAnalyticsSummary(): Observable<AnalyticsSummary> {
    return this.http.get<AnalyticsSummary>(`${API_ENDPOINTS.ANALYTICS}/summary`);
  }

  getYieldTrend(period: string = 'month'): Observable<YieldDataPoint[]> {
    return this.http.get<YieldDataPoint[]>(`${API_ENDPOINTS.ANALYTICS}/yield-trend?period=${period}`);
  }

  getZonePerformance(): Observable<ZonePerformance[]> {
    return this.http.get<ZonePerformance[]>(`${API_ENDPOINTS.ANALYTICS}/zone-performance`);
  }
}
