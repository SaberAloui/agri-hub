import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SensorService, SensorCreatePayload } from '../core/services/sensor.service';
import { Sensor, SensorStats } from '../core/interfaces/sensor.interface';

@Component({
  selector: 'app-sensors',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './sensors.component.html',
  styleUrl: './sensors.component.css',
})
export class SensorsComponent implements OnInit {
  private sensorService = inject(SensorService);

  sensors = signal<Sensor[]>([]);
  stats = signal<SensorStats | null>(null);
  page = signal(1);
  loading = signal(true);
  pageSize = 12;

  filterStatus = '';
  filterType = '';
  searchQuery = '';

  showForm = signal(false);
  saving = signal(false);
  formError = signal('');
  editingSensor: Sensor | null = null;
  deleteTarget = signal<Sensor | null>(null);

  form: SensorCreatePayload = this.emptyForm();

  ngOnInit(): void {
    this.loadStats();
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.sensorService.getSensors(1, 200).subscribe({
      next: (res) => { this.sensors.set(res.items); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  loadStats(): void {
    this.sensorService.getSensorStats().subscribe({
      next: (s) => this.stats.set(s),
    });
  }

  filteredSensors(): Sensor[] {
    return this.sensors().filter(s => {
      const matchStatus = !this.filterStatus || s.status === this.filterStatus;
      const matchType = !this.filterType || s.type === this.filterType;
      const q = this.searchQuery.toLowerCase();
      const matchSearch = !q || s.name.toLowerCase().includes(q) ||
        s.location?.toLowerCase().includes(q) || s.zone?.toLowerCase().includes(q);
      return matchStatus && matchType && matchSearch;
    });
  }

  pagedSensors(): Sensor[] {
    const start = (this.page() - 1) * this.pageSize;
    return this.filteredSensors().slice(start, start + this.pageSize);
  }

  onFilterChange(): void { this.page.set(1); }
  prevPage(): void { if (this.page() > 1) this.page.update(p => p - 1); }
  nextPage(): void { if (this.page() * this.pageSize < this.filteredSensors().length) this.page.update(p => p + 1); }
  min(a: number, b: number): number { return Math.min(a, b); }

  openAdd(): void {
    this.editingSensor = null;
    this.form = this.emptyForm();
    this.formError.set('');
    this.showForm.set(true);
  }

  openEdit(sensor: Sensor): void {
    this.editingSensor = sensor;
    this.form = {
      name: sensor.name, type: sensor.type, location: sensor.location,
      zone: sensor.zone, value: sensor.value, unit: sensor.unit,
      battery: sensor.battery, signal_strength: sensor.signal_strength, status: sensor.status,
    };
    this.formError.set('');
    this.showForm.set(true);
  }

  closeForm(): void { this.showForm.set(false); }

  submitForm(): void {
    if (!this.form.name || !this.form.location || !this.form.zone || !this.form.unit) {
      this.formError.set('Please fill in all required fields.');
      return;
    }
    this.saving.set(true);
    this.formError.set('');

    const call = this.editingSensor
      ? this.sensorService.updateSensor(this.editingSensor.id, this.form)
      : this.sensorService.createSensor(this.form);

    call.subscribe({
      next: () => {
        this.saving.set(false);
        this.showForm.set(false);
        this.load();
        this.loadStats();
      },
      error: (err) => {
        this.saving.set(false);
        this.formError.set(err?.error?.detail || 'An error occurred.');
      },
    });
  }

  confirmDelete(sensor: Sensor): void { this.deleteTarget.set(sensor); }

  doDelete(): void {
    const s = this.deleteTarget();
    if (!s) return;
    this.saving.set(true);
    this.sensorService.deleteSensor(s.id).subscribe({
      next: () => {
        this.saving.set(false);
        this.deleteTarget.set(null);
        this.load();
        this.loadStats();
      },
      error: () => this.saving.set(false),
    });
  }

  private emptyForm(): SensorCreatePayload {
    return { name: '', type: 'SOIL_MOISTURE', location: '', zone: '', value: 0, unit: '%', battery: 100, signal_strength: 100, status: 'ONLINE' };
  }

  statusBadgeClass(status: string): string {
    switch (status) {
      case 'ONLINE':  return 'text-green-700 bg-green-100';
      case 'WARNING': return 'text-amber-700 bg-amber-100';
      case 'OFFLINE': return 'text-red-600 bg-red-100';
      default:        return 'text-gray-600 bg-gray-100';
    }
  }

  batteryBarClass(battery: number): string {
    if (battery > 50) return 'bg-green-500';
    if (battery > 20) return 'bg-amber-400';
    return 'bg-red-500';
  }

  formatType(type: string): string { return type.replace(/_/g, ' '); }
}
