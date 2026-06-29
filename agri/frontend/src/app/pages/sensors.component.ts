import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SensorService, SensorCreatePayload } from '../core/services/sensor.service';
import { Sensor, SensorStats } from '../core/interfaces/sensor.interface';

@Component({
  selector: 'app-sensors',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="flex-1 space-y-6 p-6 bg-gray-50 min-h-screen">

      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-bold text-gray-900">Sensor Network</h2>
          <p class="text-sm text-gray-500 mt-0.5">Manage and monitor your deployed IoT devices.</p>
        </div>
        <button (click)="openAdd()"
          class="flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Add Sensor
        </button>
      </div>

      <!-- Stats -->
      @if (stats()) {
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div class="bg-white rounded-xl border border-gray-200 p-4 flex items-center justify-between">
            <div><p class="text-sm text-gray-500">Active</p><p class="text-2xl font-bold text-gray-900 mt-0.5">{{ stats()?.active_count }}</p></div>
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
          </div>
          <div class="bg-white rounded-xl border border-gray-200 p-4 flex items-center justify-between">
            <div><p class="text-sm text-gray-500">Warning</p><p class="text-2xl font-bold text-gray-900 mt-0.5">{{ stats()?.warning_count }}</p></div>
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          </div>
          <div class="bg-white rounded-xl border border-gray-200 p-4 flex items-center justify-between">
            <div><p class="text-sm text-gray-500">Offline</p><p class="text-2xl font-bold text-gray-900 mt-0.5">{{ stats()?.offline_count }}</p></div>
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#f43f5e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="1" y1="1" x2="23" y2="23"/><path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"/><path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"/><path d="M10.71 5.05A16 16 0 0 1 22.56 9"/><path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>
          </div>
          <div class="bg-white rounded-xl border border-gray-200 p-4 flex items-center justify-between">
            <div><p class="text-sm text-gray-500">Avg Battery</p><p class="text-2xl font-bold text-gray-900 mt-0.5">{{ stats()?.avg_battery }}%</p></div>
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="16" height="10" rx="2"/><path d="M22 11v2"/></svg>
          </div>
        </div>
      }

      <!-- Search + Filters -->
      <div class="flex flex-wrap gap-3 items-center justify-between">
        <div class="relative">
          <svg class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" xmlns="http://www.w3.org/2000/svg"
            width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input [(ngModel)]="searchQuery" (ngModelChange)="onFilterChange()" type="text"
            placeholder="Search sensors..."
            class="pl-9 pr-4 h-10 w-64 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent">
        </div>
        <div class="flex gap-2">
          <select [(ngModel)]="filterType" (change)="onFilterChange()"
            class="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500 cursor-pointer">
            <option value="">All Types</option>
            <option value="SOIL_MOISTURE">Soil Moisture</option>
            <option value="AIR_TEMPERATURE">Air Temperature</option>
            <option value="NITROGEN_FLUX">Nitrogen Flux</option>
            <option value="LEAF_WETNESS">Leaf Wetness</option>
            <option value="HUMIDITY">Humidity</option>
          </select>
          <select [(ngModel)]="filterStatus" (change)="onFilterChange()"
            class="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500 cursor-pointer">
            <option value="">All Status</option>
            <option value="ONLINE">Online</option>
            <option value="WARNING">Warning</option>
            <option value="OFFLINE">Offline</option>
          </select>
        </div>
      </div>

      <!-- Loading -->
      @if (loading()) {
        <div class="flex items-center justify-center h-48">
          <svg class="animate-spin h-8 w-8 text-green-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>
        </div>
      }

      <!-- Cards -->
      @if (!loading()) {
        @if (filteredSensors().length === 0) {
          <div class="text-center py-16 text-gray-400 text-sm">No sensors match the current filters.</div>
        } @else {
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            @for (sensor of pagedSensors(); track sensor.id) {
              <div class="bg-white rounded-xl border border-gray-200 p-5 flex flex-col gap-3 hover:shadow-md transition-shadow">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <p class="text-sm font-semibold text-gray-900 leading-tight">{{ sensor.name }}</p>
                    <p class="text-xs text-gray-400 mt-0.5">{{ sensor.location }} • {{ sensor.zone }}</p>
                  </div>
                  <span [class]="statusBadgeClass(sensor.status)"
                    class="text-xs font-semibold px-2 py-0.5 rounded-full whitespace-nowrap">{{ sensor.status }}</span>
                </div>
                <div>
                  <p class="text-3xl font-bold text-gray-900 leading-none">
                    {{ sensor.value }}<span class="text-base font-normal text-gray-500 ml-0.5">{{ sensor.unit }}</span>
                  </p>
                  <p class="text-xs text-gray-400 uppercase tracking-wider mt-1">{{ formatType(sensor.type) }}</p>
                </div>
                <div class="space-y-2 pt-1 border-t border-gray-100">
                  <div class="flex items-center gap-2 text-xs text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="16" height="10" rx="2"/><path d="M22 11v2"/></svg>
                    <span class="w-10">Battery</span>
                    <div class="flex-1 bg-gray-100 rounded-full h-1.5">
                      <div [style.width.%]="sensor.battery" [class]="batteryBarClass(sensor.battery)" class="h-1.5 rounded-full"></div>
                    </div>
                    <span class="w-7 text-right font-medium text-gray-700">{{ sensor.battery }}%</span>
                  </div>
                  <div class="flex items-center gap-2 text-xs text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>
                    <span class="w-10">Signal</span>
                    <div class="flex-1 bg-gray-100 rounded-full h-1.5">
                      <div [style.width.%]="sensor.signal_strength" class="h-1.5 rounded-full bg-green-500"></div>
                    </div>
                    <span class="w-7 text-right font-medium text-gray-700">{{ sensor.signal_strength }}%</span>
                  </div>
                </div>
                <!-- Card actions -->
                <div class="flex gap-2 pt-1">
                  <button (click)="openEdit(sensor)"
                    class="flex-1 text-xs py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Edit</button>
                  <button (click)="confirmDelete(sensor)"
                    class="flex-1 text-xs py-1.5 rounded-lg border border-red-100 text-red-500 hover:bg-red-50 transition-colors">Delete</button>
                </div>
              </div>
            }
          </div>

          @if (filteredSensors().length > pageSize) {
            <div class="flex items-center justify-between pt-2">
              <p class="text-sm text-gray-500">
                Showing {{ (page() - 1) * pageSize + 1 }}–{{ min(page() * pageSize, filteredSensors().length) }} of {{ filteredSensors().length }}
              </p>
              <div class="flex gap-2">
                <button (click)="prevPage()" [disabled]="page() === 1"
                  class="h-9 px-4 text-sm border border-gray-200 rounded-lg bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed">Previous</button>
                <button (click)="nextPage()" [disabled]="page() * pageSize >= filteredSensors().length"
                  class="h-9 px-4 text-sm border border-gray-200 rounded-lg bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed">Next</button>
              </div>
            </div>
          }
        }
      }
    </div>

    <!-- Add / Edit Dialog -->
    @if (showForm()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
          <div class="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h3 class="text-base font-semibold text-gray-900">{{ editingSensor ? 'Edit Sensor' : 'Add New Sensor' }}</h3>
            <button (click)="closeForm()" class="text-gray-400 hover:text-gray-600">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
          <div class="px-6 py-4 space-y-4">
            <div class="grid grid-cols-2 gap-4">
              <div class="col-span-2">
                <label class="block text-xs font-medium text-gray-600 mb-1">Sensor Name *</label>
                <input [(ngModel)]="form.name" type="text" placeholder="e.g. Alpha Field Moisture"
                  class="w-full h-9 px-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-600 mb-1">Type *</label>
                <select [(ngModel)]="form.type"
                  class="w-full h-9 px-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
                  <option value="SOIL_MOISTURE">Soil Moisture</option>
                  <option value="AIR_TEMPERATURE">Air Temperature</option>
                  <option value="NITROGEN_FLUX">Nitrogen Flux</option>
                  <option value="LEAF_WETNESS">Leaf Wetness</option>
                  <option value="HUMIDITY">Humidity</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-600 mb-1">Status</label>
                <select [(ngModel)]="form.status"
                  class="w-full h-9 px-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
                  <option value="ONLINE">Online</option>
                  <option value="WARNING">Warning</option>
                  <option value="OFFLINE">Offline</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-600 mb-1">Location *</label>
                <input [(ngModel)]="form.location" type="text" placeholder="e.g. North Field"
                  class="w-full h-9 px-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-600 mb-1">Zone *</label>
                <input [(ngModel)]="form.zone" type="text" placeholder="e.g. Zone A"
                  class="w-full h-9 px-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-600 mb-1">Current Value</label>
                <input [(ngModel)]="form.value" type="number"
                  class="w-full h-9 px-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-600 mb-1">Unit *</label>
                <input [(ngModel)]="form.unit" type="text" placeholder="e.g. %, °C, ppm"
                  class="w-full h-9 px-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-600 mb-1">Battery %</label>
                <input [(ngModel)]="form.battery" type="number" min="0" max="100"
                  class="w-full h-9 px-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-600 mb-1">Signal %</label>
                <input [(ngModel)]="form.signal_strength" type="number" min="0" max="100"
                  class="w-full h-9 px-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
              </div>
            </div>
            @if (formError()) {
              <p class="text-xs text-red-500">{{ formError() }}</p>
            }
          </div>
          <div class="flex gap-3 px-6 py-4 border-t border-gray-100">
            <button (click)="closeForm()"
              class="flex-1 h-9 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors">Cancel</button>
            <button (click)="submitForm()" [disabled]="saving()"
              class="flex-1 h-9 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-700 disabled:opacity-50 transition-colors">
              {{ saving() ? 'Saving…' : (editingSensor ? 'Save Changes' : 'Add Sensor') }}
            </button>
          </div>
        </div>
      </div>
    }

    <!-- Delete Confirm Dialog -->
    @if (deleteTarget()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
          <h3 class="text-base font-semibold text-gray-900 mb-2">Delete Sensor</h3>
          <p class="text-sm text-gray-500 mb-6">
            Are you sure you want to delete <span class="font-medium text-gray-800">{{ deleteTarget()?.name }}</span>? This cannot be undone.
          </p>
          <div class="flex gap-3">
            <button (click)="deleteTarget.set(null)"
              class="flex-1 h-9 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
            <button (click)="doDelete()" [disabled]="saving()"
              class="flex-1 h-9 rounded-lg bg-red-500 text-white text-sm font-medium hover:bg-red-600 disabled:opacity-50">
              {{ saving() ? 'Deleting…' : 'Delete' }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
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
