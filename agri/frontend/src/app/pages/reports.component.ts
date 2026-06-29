import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReportsService } from '../core/services/reports.service';
import { PdfService } from '../core/services/pdf.service';
import { Report, ReportTemplate } from '../core/interfaces/report.interface';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex-1 space-y-6 p-6 bg-gray-50 min-h-screen">

      <div>
        <h2 class="text-2xl font-bold text-gray-900">Reports</h2>
        <p class="text-sm text-gray-500 mt-0.5">Generate and download farm analytics reports.</p>
      </div>

      @if (loading()) {
        <div class="flex items-center justify-center h-40">
          <svg class="animate-spin h-8 w-8 text-green-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>
        </div>
      }

      @if (!loading()) {
        <!-- Templates -->
        <div>
          <h3 class="text-base font-semibold text-gray-800 mb-3">Generate a Report</h3>
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            @for (tpl of templates(); track tpl.id) {
              <div class="bg-white rounded-xl border border-gray-200 p-5 hover:border-green-400 hover:shadow-sm transition-all">
                <div class="flex items-start justify-between mb-3">
                  <div class="p-2 bg-green-50 rounded-lg">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                      <polyline points="14 2 14 8 20 8"/>
                      <line x1="16" y1="13" x2="8" y2="13"/>
                      <line x1="16" y1="17" x2="8" y2="17"/>
                    </svg>
                  </div>
                  <span class="text-xs text-gray-400">~{{ tpl.estimated_time_minutes }} min</span>
                </div>
                <h4 class="text-sm font-semibold text-gray-900">{{ tpl.name }}</h4>
                <p class="text-xs text-gray-500 mt-1 mb-4">{{ tpl.description }}</p>
                <button (click)="generate(tpl)" [disabled]="generating() === tpl.id"
                  class="w-full h-8 rounded-lg border border-green-600 text-green-600 text-xs font-medium hover:bg-green-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                  {{ generating() === tpl.id ? 'Generating…' : 'Generate' }}
                </button>
              </div>
            }
          </div>
        </div>

        <!-- Reports Table -->
        <div>
          <h3 class="text-base font-semibold text-gray-800 mb-3">Generated Reports</h3>
          <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table class="w-full text-sm">
              <thead class="border-b border-gray-100 bg-gray-50">
                <tr>
                  <th class="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th class="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th class="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th class="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Size</th>
                  <th class="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th class="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase">Action</th>
                </tr>
              </thead>
              <tbody>
                @for (report of reports(); track report.id) {
                  <tr class="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td class="px-5 py-3 font-medium text-gray-900">{{ report.name }}</td>
                    <td class="px-5 py-3"><span class="px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700">{{ report.type }}</span></td>
                    <td class="px-5 py-3 text-gray-600">{{ report.generated_at | date:'mediumDate' }}</td>
                    <td class="px-5 py-3 text-gray-600">{{ report.size_mb | number:'1.1-1' }} MB</td>
                    <td class="px-5 py-3"><span [class]="statusClass(report.status)" class="px-2 py-0.5 rounded text-xs font-medium">{{ report.status | titlecase }}</span></td>
                    <td class="px-5 py-3 text-right">
                      <button (click)="download(report)" [disabled]="report.status !== 'ready'"
                        class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                          <polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>
                        </svg>
                        Download
                      </button>
                    </td>
                  </tr>
                }
                @empty {
                  <tr><td colspan="6" class="text-center py-10 text-gray-400 text-sm">No reports yet. Generate one above.</td></tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }
    </div>
  `,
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
