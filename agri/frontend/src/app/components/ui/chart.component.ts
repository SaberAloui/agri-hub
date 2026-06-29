import { Component, ElementRef, Input, OnChanges, OnDestroy, ViewChild, AfterViewInit, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import Chart, { ChartConfiguration } from 'chart.js/auto';

@Component({
  selector: 'app-chart',
  standalone: true,
  template: `
    <div class="w-full h-full relative" style="min-height: 300px;">
      <canvas #chartCanvas></canvas>
    </div>
  `
})
export class ChartComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('chartCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  
  @Input() type: ChartConfiguration['type'] = 'bar';
  @Input() data: ChartConfiguration['data'] = { labels: [], datasets: [] };
  @Input() options: ChartConfiguration['options'] = { responsive: true, maintainAspectRatio: false };

  private chart: Chart | null = null;
  private isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngAfterViewInit() {
    if (this.isBrowser) {
      this.initChart();
    }
  }

  ngOnChanges() {
    if (this.isBrowser && this.chart) {
      this.updateChart();
    }
  }

  ngOnDestroy() {
    if (this.isBrowser && this.chart) {
       this.chart.destroy();
    }
  }

  private initChart() {
    if (!this.canvasRef) return;
    
    this.chart = new Chart(this.canvasRef.nativeElement, {
      type: this.type,
      data: this.data,
      options: this.options
    });
  }

  private updateChart() {
    if (!this.chart) return;
    this.chart.data = this.data;
    this.chart.options = this.options || {};
    this.chart.update('none');
  }
}
