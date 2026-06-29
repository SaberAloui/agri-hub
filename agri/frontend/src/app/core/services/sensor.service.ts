import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PaginatedSensors, Sensor, SensorStats } from '../interfaces/sensor.interface';
import { API_ENDPOINTS } from '../enums/api.endpoints';

export interface SensorCreatePayload {
  name: string;
  type: string;
  location: string;
  zone: string;
  value: number;
  unit: string;
  battery: number;
  signal_strength: number;
  status: string;
}

@Injectable({ providedIn: 'root' })
export class SensorService {
  private http = inject(HttpClient);

  getSensors(page = 1, size = 20, type?: string, status?: string): Observable<PaginatedSensors> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (type) params = params.set('type', type);
    if (status) params = params.set('status', status);
    return this.http.get<PaginatedSensors>(API_ENDPOINTS.SENSORS, { params });
  }

  getSensorStats(): Observable<SensorStats> {
    return this.http.get<SensorStats>(`${API_ENDPOINTS.SENSORS}/stats`);
  }

  getSensorById(id: string): Observable<Sensor> {
    return this.http.get<Sensor>(`${API_ENDPOINTS.SENSORS}/${id}`);
  }

  createSensor(payload: SensorCreatePayload): Observable<Sensor> {
    return this.http.post<Sensor>(API_ENDPOINTS.SENSORS, payload);
  }

  updateSensor(id: string, payload: Partial<SensorCreatePayload>): Observable<Sensor> {
    return this.http.patch<Sensor>(`${API_ENDPOINTS.SENSORS}/${id}`, payload);
  }

  deleteSensor(id: string): Observable<void> {
    return this.http.delete<void>(`${API_ENDPOINTS.SENSORS}/${id}`);
  }
}
