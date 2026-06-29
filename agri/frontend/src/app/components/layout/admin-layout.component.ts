import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SidebarComponent } from './sidebar.component';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, SidebarComponent],
  styles: [`
    @keyframes shimmer {
      0%   { background-position: -600px 0; }
      100% { background-position:  600px 0; }
    }
    .sk {
      display: inline-block;
      background: linear-gradient(90deg, #f0f2f5 25%, #e4e7ec 50%, #f0f2f5 75%);
      background-size: 1200px 100%;
      animation: shimmer 1.6s infinite linear;
      border-radius: 4px;
    }
  `],
  template: `
    <div class="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <app-sidebar></app-sidebar>
      <div class="flex flex-col min-h-screen">

        <header class="flex h-14 items-center gap-4 border-b bg-white px-4 lg:h-[60px] lg:px-6 sticky top-0 z-10 shadow-sm">
          <div class="w-full flex-1">
            @if (user(); as u) {
              <p class="text-sm text-gray-500">
                Welcome back, <span class="font-semibold text-gray-900">{{ u.name }}</span>
              </p>
            } @else {
              <span class="sk" style="width:160px; height:14px; vertical-align:middle"></span>
            }
          </div>

          <div class="flex items-center gap-3">
            <div class="flex items-center gap-2">
              @if (user(); as u) {
                <div class="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center text-white text-xs font-semibold">
                  {{ u.avatar_initials || 'U' }}
                </div>
                <div class="hidden md:block">
                  <p class="text-sm font-medium text-gray-900 leading-none">{{ u.name }}</p>
                  <p class="text-xs text-gray-500">{{ u.farm_name }}</p>
                </div>
              } @else {
                <span class="sk" style="width:32px; height:32px; border-radius:50%"></span>
                <div class="hidden md:flex flex-col gap-1">
                  <span class="sk" style="width:100px; height:12px"></span>
                  <span class="sk" style="width:72px;  height:10px"></span>
                </div>
              }
            </div>

            <button
              (click)="logout()"
              class="flex items-center gap-1.5 text-sm text-gray-500 hover:text-red-600 transition-colors px-2 py-1 rounded-md hover:bg-red-50"
              title="Sign out">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
              <span class="hidden md:inline">Sign out</span>
            </button>
          </div>
        </header>

        <main class="flex flex-1 flex-col">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
})
export class AdminLayoutComponent {
  private authService = inject(AuthService);
  user = computed(() => this.authService.currentUser());

  logout(): void {
    this.authService.logout();
  }
}
