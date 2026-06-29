export interface Report {
  id: string;
  name: string;
  type: string;
  generated_at: string;
  size_mb: number;
  file_format: string;
  status: string;
}

export interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  type: string;
  estimated_time_minutes: number;
}
