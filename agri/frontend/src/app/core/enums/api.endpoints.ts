import { environment } from '../../../environments/environment';

export const API_ENDPOINTS = {
  SENSORS: `${environment.apiUrl}/api/sensors`,
  AUTH: `${environment.apiUrl}/api/auth`,
  ANALYTICS: `${environment.apiUrl}/api/analytics`,
  REPORTS: `${environment.apiUrl}/api/reports`,
  BILLING: `${environment.apiUrl}/api/billing`,
  ADMIN: `${environment.apiUrl}/api/admin`,
};