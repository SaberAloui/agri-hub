import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReportsService } from '../core/services/reports.service';
import { PdfService } from '../core/services/pdf.service';
import { Report, ReportTemplate } from '../core/interfaces/report.interface';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.css',
})
export class ReportsComponent implements OnInit {
  private reportsService = inject(ReportsService);
  private pdfService = inject(PdfService);

  reports = signal<Report[]>([]);
  templates = signal<ReportTemplate[]>([]);
  loading = signal(true);
  generating = signal<string | null>(null);

  ngOnInit(): void {
    this.reportsService.getReports().subscribe({
      next: (r) => { this.reports.set(r); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
    this.reportsService.getTemplates().subscribe({ next: (t) => this.templates.set(t) });
  }

  generate(tpl: ReportTemplate): void {
    this.generating.set(tpl.id);
    this.reportsService.generateReport({ template_id: tpl.id, name: tpl.name, type: tpl.type }).subscribe({
      next: (report) => { this.reports.update(list => [report, ...list]); this.generating.set(null); },
      error: () => this.generating.set(null),
    });
  }

  download(report: Report): void {
    this.pdfService.download(report);
  }

  statusClass(status: string): string {
    switch (status) {
      case 'ready':      return 'bg-green-50 text-green-700';
      case 'generating': return 'bg-amber-50 text-amber-700';
      case 'failed':     return 'bg-red-50 text-red-700';
      default:           return 'bg-gray-50 text-gray-600';
    }
  }
}
