import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_ENDPOINTS } from '../enums/api.endpoints';
import { Report, ReportTemplate } from '../interfaces/report.interface';

export interface ReportGeneratePayload {
  template_id: string;
  name: string;
  type: string;
}

@Injectable({ providedIn: 'root' })
export class ReportsService {
  private http = inject(HttpClient);

  getReports(): Observable<Report[]> {
    return this.http.get<Report[]>(API_ENDPOINTS.REPORTS);
  }

  getTemplates(): Observable<ReportTemplate[]> {
    return this.http.get<ReportTemplate[]>(`${API_ENDPOINTS.REPORTS}/templates`);
  }

  generateReport(payload: ReportGeneratePayload): Observable<Report> {
    return this.http.post<Report>(API_ENDPOINTS.REPORTS, payload);
  }
}
