import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="hidden md:flex flex-col w-64 min-h-screen bg-white border-r border-gray-200">

      <!-- Brand -->
      <div class="flex items-center gap-2 px-5 py-4 border-b border-gray-100">
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none"
          stroke="#16a34a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
        </svg>
        <span class="text-base font-bold text-gray-900 tracking-tight">Agrisense Pro</span>
      </div>

      <!-- Main Nav -->
      <nav class="flex-1 px-3 py-4 space-y-1 overflow-y-auto">

        <a routerLink="/" routerLinkActive="!bg-green-600 !text-white [&_svg]:stroke-white"
          [routerLinkActiveOptions]="{exact: true}"
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-600 text-sm font-medium transition-colors hover:bg-gray-100 group">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
            <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
          </svg>
          Overview
        </a>

        <a routerLink="/sensors" routerLinkActive="!bg-green-600 !text-white [&_svg]:stroke-white"
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-600 text-sm font-medium transition-colors hover:bg-gray-100 group">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
          </svg>
          Sensors
        </a>

        <a routerLink="/analytics" routerLinkActive="!bg-green-600 !text-white [&_svg]:stroke-white"
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-600 text-sm font-medium transition-colors hover:bg-gray-100 group">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>
          </svg>
          Analytics
        </a>

        <a routerLink="/reports" routerLinkActive="!bg-green-600 !text-white [&_svg]:stroke-white"
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-600 text-sm font-medium transition-colors hover:bg-gray-100 group">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
          </svg>
          Reports
        </a>

        <a routerLink="/billing" routerLinkActive="!bg-green-600 !text-white [&_svg]:stroke-white"
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-600 text-sm font-medium transition-colors hover:bg-gray-100 group">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>
          </svg>
          Billing
        </a>

        <!-- Admin section -->
        @if (auth.currentUser()?.role === 'admin') {
          <div class="pt-4 mt-2">
            <p class="px-3 mb-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">Admin</p>

            <a routerLink="/admin" routerLinkActive="!bg-green-600 !text-white [&_svg]:stroke-white"
              [routerLinkActiveOptions]="{exact: true}"
              class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-600 text-sm font-medium transition-colors hover:bg-gray-100 group">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/>
              </svg>
              Overview
            </a>

            <a routerLink="/admin/users" routerLinkActive="!bg-green-600 !text-white [&_svg]:stroke-white"
              class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-600 text-sm font-medium transition-colors hover:bg-gray-100 group">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
              Users
            </a>

            <a routerLink="/admin/revenue" routerLinkActive="!bg-green-600 !text-white [&_svg]:stroke-white"
              class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-600 text-sm font-medium transition-colors hover:bg-gray-100 group">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="12" y1="1" x2="12" y2="23"/>
                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
              </svg>
              Revenue
            </a>

          </div>
        }

      </nav>
    </div>
  `
})
export class SidebarComponent {
  auth = inject(AuthService);
}
