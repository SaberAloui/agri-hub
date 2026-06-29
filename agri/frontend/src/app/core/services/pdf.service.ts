import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Report } from '../interfaces/report.interface';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class PdfService {
  private auth = inject(AuthService);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  download(report: Report): void {
    if (!this.isBrowser) return;
    const html = this.buildHtml(report);
    const win = window.open('', '_blank', 'width=900,height=700');
    if (!win) return;
    win.document.write(html);
    win.document.close();
    win.onload = () => setTimeout(() => win.print(), 400);
  }

  private buildHtml(report: Report): string {
    const user = this.auth.currentUser();
    const farm = user?.farm_name ?? 'Agri-Hub Farm';
    const date = new Date(report.generated_at).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric',
    });
    const time = new Date(report.generated_at).toLocaleTimeString('en-US', {
      hour: '2-digit', minute: '2-digit',
    });

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<title>${report.name}</title>
<style>
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: 'Segoe UI', Arial, sans-serif;
    color: #1f2937;
    background: #fff;
    font-size: 13px;
    line-height: 1.5;
  }
  .page {
    max-width: 800px;
    margin: 0 auto;
    padding: 48px 48px 64px;
  }

  /* ── Header ── */
  .header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    padding-bottom: 20px;
    border-bottom: 3px solid #16a34a;
    margin-bottom: 32px;
  }
  .brand { display: flex; align-items: center; gap: 10px; }
  .brand-icon { width: 36px; height: 36px; background: #16a34a; border-radius: 8px;
    display: flex; align-items: center; justify-content: center; }
  .brand-icon svg { width: 22px; height: 22px; stroke: white; fill: none; }
  .brand-name { font-size: 20px; font-weight: 700; color: #16a34a; letter-spacing: -0.3px; }
  .brand-sub { font-size: 11px; color: #6b7280; margin-top: 1px; }
  .header-right { text-align: right; }
  .header-right .report-id { font-size: 11px; color: #9ca3af; }
  .header-right .report-date { font-size: 12px; color: #4b5563; margin-top: 2px; }

  /* ── Title block ── */
  .title-block {
    background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
    border: 1px solid #bbf7d0;
    border-radius: 12px;
    padding: 24px 28px;
    margin-bottom: 28px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .report-title { font-size: 22px; font-weight: 700; color: #14532d; }
  .report-type-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 12px;
    background: #16a34a;
    color: white;
    border-radius: 20px;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.5px;
    text-transform: uppercase;
    margin-top: 6px;
  }
  .title-right { text-align: right; }
  .farm-label { font-size: 11px; color: #6b7280; }
  .farm-name { font-size: 14px; font-weight: 600; color: #111827; }

  /* ── Meta grid ── */
  .meta-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;
    margin-bottom: 28px;
  }
  .meta-card {
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    padding: 12px 14px;
    background: #fafafa;
  }
  .meta-label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; color: #9ca3af; font-weight: 600; }
  .meta-value { font-size: 14px; font-weight: 600; color: #111827; margin-top: 3px; }
  .meta-value.green { color: #16a34a; }

  /* ── Section ── */
  .section { margin-bottom: 28px; }
  .section-title {
    font-size: 14px;
    font-weight: 700;
    color: #111827;
    border-left: 3px solid #16a34a;
    padding-left: 10px;
    margin-bottom: 14px;
  }

  /* ── Table ── */
  table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
  thead tr { background: #f3f4f6; }
  th {
    text-align: left;
    padding: 10px 14px;
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.4px;
    color: #6b7280;
    border-bottom: 1px solid #e5e7eb;
  }
  td { padding: 10px 14px; border-bottom: 1px solid #f3f4f6; color: #374151; }
  tr:last-child td { border-bottom: none; }
  tr:hover td { background: #f9fafb; }
  .badge {
    display: inline-block;
    padding: 2px 8px;
    border-radius: 12px;
    font-size: 11px;
    font-weight: 600;
  }
  .badge-green { background: #dcfce7; color: #16a34a; }
  .badge-amber { background: #fef3c7; color: #d97706; }
  .badge-red   { background: #fee2e2; color: #dc2626; }
  .badge-blue  { background: #dbeafe; color: #2563eb; }

  /* ── Bar visual ── */
  .bar-row { display: flex; align-items: center; gap: 10px; }
  .bar-track { flex: 1; height: 8px; background: #e5e7eb; border-radius: 4px; }
  .bar-fill  { height: 8px; background: #16a34a; border-radius: 4px; }
  .bar-val   { font-size: 12px; font-weight: 600; color: #374151; min-width: 36px; text-align: right; }

  /* ── Summary box ── */
  .summary-box {
    background: #f9fafb;
    border: 1px solid #e5e7eb;
    border-radius: 10px;
    padding: 18px 20px;
    margin-bottom: 20px;
  }
  .summary-box p { color: #4b5563; line-height: 1.7; }

  /* ── Stat row ── */
  .stat-row { display: flex; gap: 16px; margin-bottom: 16px; }
  .stat-box {
    flex: 1;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    padding: 14px 16px;
    text-align: center;
    background: #fff;
  }
  .stat-box .num { font-size: 24px; font-weight: 700; color: #111827; }
  .stat-box .lbl { font-size: 11px; color: #9ca3af; margin-top: 2px; }

  /* ── Footer ── */
  .footer {
    margin-top: 40px;
    padding-top: 16px;
    border-top: 1px solid #e5e7eb;
    display: flex;
    justify-content: space-between;
    align-items: center;
    color: #9ca3af;
    font-size: 11px;
  }
  .footer strong { color: #16a34a; }

  /* ── Watermark ── */
  .confidential {
    text-align: center;
    font-size: 10px;
    color: #d1d5db;
    letter-spacing: 2px;
    text-transform: uppercase;
    margin-bottom: 4px;
  }

  @media print {
    body { background: white; }
    .page { padding: 32px; }
    .no-print { display: none !important; }
  }
</style>
</head>
<body>
<div class="page">

  <!-- Header -->
  <div class="header">
    <div class="brand">
      <div class="brand-icon">
        <svg viewBox="0 0 24 24" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
        </svg>
      </div>
      <div>
        <div class="brand-name">Agrisense Pro</div>
        <div class="brand-sub">IoT Farm Monitoring Platform</div>
      </div>
    </div>
    <div class="header-right">
      <div class="report-id">Report ID: ${report.id.substring(0, 8).toUpperCase()}</div>
      <div class="report-date">${date} at ${time}</div>
    </div>
  </div>

  <!-- Title block -->
  <div class="title-block">
    <div>
      <div class="report-title">${report.name}</div>
      <span class="report-type-badge">${report.type}</span>
    </div>
    <div class="title-right">
      <div class="farm-label">Farm / Organization</div>
      <div class="farm-name">${farm}</div>
    </div>
  </div>

  <!-- Meta grid -->
  <div class="meta-grid">
    <div class="meta-card">
      <div class="meta-label">Status</div>
      <div class="meta-value green">✓ ${report.status.charAt(0).toUpperCase() + report.status.slice(1)}</div>
    </div>
    <div class="meta-card">
      <div class="meta-label">Format</div>
      <div class="meta-value">${report.file_format}</div>
    </div>
    <div class="meta-card">
      <div class="meta-label">File Size</div>
      <div class="meta-value">${report.size_mb.toFixed(1)} MB</div>
    </div>
    <div class="meta-card">
      <div class="meta-label">Generated</div>
      <div class="meta-value">${date}</div>
    </div>
  </div>

  ${this.buildContent(report)}

  <!-- Footer -->
  <div class="confidential">Confidential — For internal use only</div>
  <div class="footer">
    <span>Generated by <strong>Agrisense Pro</strong> · ${date}</span>
    <span>${farm} · Page 1 of 1</span>
  </div>

</div>
</body>
</html>`;
  }

  private buildContent(report: Report): string {
    switch (report.type) {
      case 'YIELD':      return this.yieldContent();
      case 'IRRIGATION': return this.irrigationContent();
      case 'SOIL':       return this.soilContent();
      case 'PEST':       return this.pestContent();
      default:           return this.yieldContent();
    }
  }

  private yieldContent(): string {
    return `
    <div class="section">
      <div class="section-title">Executive Summary</div>
      <div class="summary-box">
        <p>This Crop Health Summary report provides a comprehensive overview of yield projections, vegetation health indices, and zone-level performance across all monitored fields. Data is sourced from IoT sensor readings and remote sensing proxies captured over the current growing season.</p>
      </div>
      <div class="stat-row">
        <div class="stat-box"><div class="num">1,420</div><div class="lbl">Projected Yield (tons/ha)</div></div>
        <div class="stat-box"><div class="num">0.73</div><div class="lbl">NDVI Index</div></div>
        <div class="stat-box"><div class="num">82.1</div><div class="lbl">Soil Health Score</div></div>
        <div class="stat-box"><div class="num">+29.1%</div><div class="lbl">vs Last Season</div></div>
      </div>
    </div>

    <div class="section">
      <div class="section-title">Zone Performance</div>
      <table>
        <thead><tr><th>Zone</th><th>Avg Moisture</th><th>Temp (°C)</th><th>NDVI</th><th>Status</th><th>Yield Est.</th></tr></thead>
        <tbody>
          <tr><td>Zone A — North Field</td><td><div class="bar-row"><div class="bar-track"><div class="bar-fill" style="width:80%"></div></div><span class="bar-val">80%</span></div></td><td>24.2</td><td>0.81</td><td><span class="badge badge-green">Optimal</span></td><td>2.1 t/ha</td></tr>
          <tr><td>Zone B — South Orchard</td><td><div class="bar-row"><div class="bar-track"><div class="bar-fill" style="width:42%"></div></div><span class="bar-val">42%</span></div></td><td>26.8</td><td>0.67</td><td><span class="badge badge-amber">Warning</span></td><td>1.4 t/ha</td></tr>
          <tr><td>Zone C — West Vineyard</td><td><div class="bar-row"><div class="bar-track"><div class="bar-fill" style="width:68%"></div></div><span class="bar-val">68%</span></div></td><td>22.1</td><td>0.74</td><td><span class="badge badge-green">Optimal</span></td><td>1.9 t/ha</td></tr>
          <tr><td>Zone D — East Plots</td><td><div class="bar-row"><div class="bar-track"><div class="bar-fill" style="width:55%"></div></div><span class="bar-val">55%</span></div></td><td>25.3</td><td>0.71</td><td><span class="badge badge-green">Good</span></td><td>1.7 t/ha</td></tr>
        </tbody>
      </table>
    </div>

    <div class="section">
      <div class="section-title">Monthly Yield Trend</div>
      <table>
        <thead><tr><th>Month</th><th>Actual (tons/ha)</th><th>Forecast (tons/ha)</th><th>Variance</th><th>Assessment</th></tr></thead>
        <tbody>
          <tr><td>August</td><td>680</td><td>660</td><td><span style="color:#16a34a">+3.0%</span></td><td><span class="badge badge-green">Above forecast</span></td></tr>
          <tr><td>September</td><td>730</td><td>720</td><td><span style="color:#16a34a">+1.4%</span></td><td><span class="badge badge-green">Above forecast</span></td></tr>
          <tr><td>October</td><td>860</td><td>810</td><td><span style="color:#16a34a">+6.2%</span></td><td><span class="badge badge-green">Above forecast</span></td></tr>
          <tr><td>November</td><td>800</td><td>820</td><td><span style="color:#d97706">-2.4%</span></td><td><span class="badge badge-amber">Below forecast</span></td></tr>
          <tr><td>December</td><td>1,020</td><td>960</td><td><span style="color:#16a34a">+6.3%</span></td><td><span class="badge badge-green">Above forecast</span></td></tr>
          <tr><td>January</td><td>1,380</td><td>1,100</td><td><span style="color:#16a34a">+25.5%</span></td><td><span class="badge badge-green">Exceptional</span></td></tr>
        </tbody>
      </table>
    </div>`;
  }

  private irrigationContent(): string {
    return `
    <div class="section">
      <div class="section-title">Executive Summary</div>
      <div class="summary-box">
        <p>This Monthly Water Usage report details irrigation activity, efficiency metrics, and water consumption across all monitored zones. Total water applied is compared against optimal thresholds derived from soil moisture sensor readings and evapotranspiration models.</p>
      </div>
      <div class="stat-row">
        <div class="stat-box"><div class="num">87.4%</div><div class="lbl">Water Efficiency</div></div>
        <div class="stat-box"><div class="num">24,800 L</div><div class="lbl">Total Applied</div></div>
        <div class="stat-box"><div class="num">3,200 L</div><div class="lbl">Saved vs Baseline</div></div>
        <div class="stat-box"><div class="num">+5.2%</div><div class="lbl">Efficiency Gain</div></div>
      </div>
    </div>

    <div class="section">
      <div class="section-title">Weekly Water Usage</div>
      <table>
        <thead><tr><th>Week</th><th>Zone A (L)</th><th>Zone B (L)</th><th>Zone C (L)</th><th>Zone D (L)</th><th>Total (L)</th><th>Efficiency</th></tr></thead>
        <tbody>
          <tr><td>Week 1</td><td>1,240</td><td>980</td><td>1,100</td><td>860</td><td>4,180</td><td><span class="badge badge-green">91%</span></td></tr>
          <tr><td>Week 2</td><td>1,380</td><td>1,120</td><td>1,050</td><td>920</td><td>4,470</td><td><span class="badge badge-green">88%</span></td></tr>
          <tr><td>Week 3</td><td>1,190</td><td>1,040</td><td>1,200</td><td>780</td><td>4,210</td><td><span class="badge badge-amber">82%</span></td></tr>
          <tr><td>Week 4</td><td>1,310</td><td>960</td><td>1,080</td><td>840</td><td>4,190</td><td><span class="badge badge-green">89%</span></td></tr>
          <tr><td><strong>Total</strong></td><td><strong>5,120</strong></td><td><strong>4,100</strong></td><td><strong>4,430</strong></td><td><strong>3,400</strong></td><td><strong>17,050</strong></td><td><span class="badge badge-green">87.5%</span></td></tr>
        </tbody>
      </table>
    </div>

    <div class="section">
      <div class="section-title">Irrigation Events</div>
      <table>
        <thead><tr><th>Date</th><th>Zone</th><th>Duration</th><th>Volume (L)</th><th>Trigger</th><th>Outcome</th></tr></thead>
        <tbody>
          <tr><td>May 2, 07:30</td><td>Zone A</td><td>45 min</td><td>1,240</td><td>Soil moisture &lt; 35%</td><td><span class="badge badge-green">Optimal</span></td></tr>
          <tr><td>May 5, 06:00</td><td>Zone B</td><td>38 min</td><td>980</td><td>Schedule</td><td><span class="badge badge-green">Optimal</span></td></tr>
          <tr><td>May 9, 08:15</td><td>Zone C</td><td>52 min</td><td>1,200</td><td>Soil moisture &lt; 40%</td><td><span class="badge badge-amber">Over-irrigated</span></td></tr>
          <tr><td>May 12, 07:00</td><td>Zone D</td><td>31 min</td><td>840</td><td>Schedule</td><td><span class="badge badge-green">Optimal</span></td></tr>
        </tbody>
      </table>
    </div>`;
  }

  private soilContent(): string {
    return `
    <div class="section">
      <div class="section-title">Executive Summary</div>
      <div class="summary-box">
        <p>This Soil Analysis report presents nutrient levels, moisture content, pH readings, and depletion rates measured by in-ground sensors across all monitored field zones. Readings are compared against optimal ranges for the detected crop type.</p>
      </div>
      <div class="stat-row">
        <div class="stat-box"><div class="num">82.1</div><div class="lbl">Soil Health Score</div></div>
        <div class="stat-box"><div class="num">6.8</div><div class="lbl">Avg pH</div></div>
        <div class="stat-box"><div class="num">68%</div><div class="lbl">Avg Moisture</div></div>
        <div class="stat-box"><div class="num">12.1 ppm</div><div class="lbl">Avg Nitrogen</div></div>
      </div>
    </div>

    <div class="section">
      <div class="section-title">Nutrient Analysis by Zone</div>
      <table>
        <thead><tr><th>Zone</th><th>pH</th><th>Nitrogen (ppm)</th><th>Phosphorus (ppm)</th><th>Potassium (ppm)</th><th>Organic Matter</th><th>Health</th></tr></thead>
        <tbody>
          <tr><td>Zone A — North Field</td><td>6.9</td><td>14.2</td><td>22.1</td><td>180</td><td>4.2%</td><td><span class="badge badge-green">Excellent</span></td></tr>
          <tr><td>Zone B — South Orchard</td><td>6.4</td><td>8.6</td><td>18.4</td><td>145</td><td>2.8%</td><td><span class="badge badge-amber">Deficient</span></td></tr>
          <tr><td>Zone C — West Vineyard</td><td>7.1</td><td>15.8</td><td>24.0</td><td>195</td><td>4.6%</td><td><span class="badge badge-green">Excellent</span></td></tr>
          <tr><td>Zone D — East Plots</td><td>6.7</td><td>11.4</td><td>20.2</td><td>162</td><td>3.5%</td><td><span class="badge badge-green">Good</span></td></tr>
        </tbody>
      </table>
    </div>

    <div class="section">
      <div class="section-title">Moisture Profile (Last 30 Days)</div>
      <table>
        <thead><tr><th>Zone</th><th>Min</th><th>Max</th><th>Avg</th><th>Trend</th><th>Action Required</th></tr></thead>
        <tbody>
          <tr><td>Zone A</td><td>38%</td><td>72%</td><td>58%</td><td>↑ Stable</td><td><span class="badge badge-green">None</span></td></tr>
          <tr><td>Zone B</td><td>22%</td><td>48%</td><td>34%</td><td>↓ Declining</td><td><span class="badge badge-red">Increase Irrigation</span></td></tr>
          <tr><td>Zone C</td><td>45%</td><td>78%</td><td>62%</td><td>↑ Stable</td><td><span class="badge badge-green">None</span></td></tr>
          <tr><td>Zone D</td><td>30%</td><td>60%</td><td>47%</td><td>→ Flat</td><td><span class="badge badge-amber">Monitor Closely</span></td></tr>
        </tbody>
      </table>
    </div>`;
  }

  private pestContent(): string {
    return `
    <div class="section">
      <div class="section-title">Executive Summary</div>
      <div class="summary-box">
        <p>This Pest Activity Log documents all sensor-triggered pest alerts, field observations, and treatment events recorded during the reporting period. Alerts are correlated with humidity, temperature, and leaf wetness readings to identify risk conditions.</p>
      </div>
      <div class="stat-row">
        <div class="stat-box"><div class="num">7</div><div class="lbl">Total Alerts</div></div>
        <div class="stat-box"><div class="num">3</div><div class="lbl">High Severity</div></div>
        <div class="stat-box"><div class="num">2</div><div class="lbl">Zones Affected</div></div>
        <div class="stat-box"><div class="num">5</div><div class="lbl">Resolved</div></div>
      </div>
    </div>

    <div class="section">
      <div class="section-title">Alert Log</div>
      <table>
        <thead><tr><th>Date / Time</th><th>Zone</th><th>Sensor</th><th>Trigger</th><th>Severity</th><th>Status</th></tr></thead>
        <tbody>
          <tr><td>May 1, 14:22</td><td>Zone B</td><td>Leaf Wetness LW-2</td><td>Wetness index &gt; 0.9 for 6h</td><td><span class="badge badge-red">High</span></td><td><span class="badge badge-green">Resolved</span></td></tr>
          <tr><td>May 3, 09:15</td><td>Zone B</td><td>Humidity HM-1</td><td>Humidity &gt; 85% sustained</td><td><span class="badge badge-amber">Medium</span></td><td><span class="badge badge-green">Resolved</span></td></tr>
          <tr><td>May 6, 16:40</td><td>Zone A</td><td>Temp AT-201</td><td>Temp 28–32°C + high humidity</td><td><span class="badge badge-red">High</span></td><td><span class="badge badge-green">Resolved</span></td></tr>
          <tr><td>May 8, 11:05</td><td>Zone B</td><td>Leaf Wetness LW-2</td><td>Fungal risk threshold exceeded</td><td><span class="badge badge-red">High</span></td><td><span class="badge badge-amber">Monitoring</span></td></tr>
          <tr><td>May 10, 08:30</td><td>Zone C</td><td>Soil SM-104</td><td>Moisture anomaly detected</td><td><span class="badge badge-blue">Low</span></td><td><span class="badge badge-green">Resolved</span></td></tr>
          <tr><td>May 11, 17:00</td><td>Zone A</td><td>Nitrogen NF-312</td><td>N-flux spike (+40%)</td><td><span class="badge badge-amber">Medium</span></td><td><span class="badge badge-amber">Monitoring</span></td></tr>
        </tbody>
      </table>
    </div>

    <div class="section">
      <div class="section-title">Risk Conditions (Current)</div>
      <table>
        <thead><tr><th>Risk Factor</th><th>Zone B</th><th>Zone A</th><th>Zone C</th><th>Zone D</th></tr></thead>
        <tbody>
          <tr><td>Leaf Wetness (&gt;0.8)</td><td><span class="badge badge-red">High</span></td><td><span class="badge badge-green">Low</span></td><td><span class="badge badge-green">Low</span></td><td><span class="badge badge-green">Low</span></td></tr>
          <tr><td>Humidity (&gt;80%)</td><td><span class="badge badge-amber">Med</span></td><td><span class="badge badge-green">Low</span></td><td><span class="badge badge-green">Low</span></td><td><span class="badge badge-amber">Med</span></td></tr>
          <tr><td>Temp Range (28–35°C)</td><td><span class="badge badge-green">Low</span></td><td><span class="badge badge-amber">Med</span></td><td><span class="badge badge-green">Low</span></td><td><span class="badge badge-green">Low</span></td></tr>
          <tr><td>Fungal Risk Score</td><td><span class="badge badge-red">7.2 / 10</span></td><td><span class="badge badge-amber">4.1 / 10</span></td><td><span class="badge badge-green">1.8 / 10</span></td><td><span class="badge badge-green">2.3 / 10</span></td></tr>
        </tbody>
      </table>
    </div>`;
  }
}
