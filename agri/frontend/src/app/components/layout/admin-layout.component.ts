import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SidebarComponent } from './sidebar.component';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, SidebarComponent],
  template: `
    <div class="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <app-sidebar></app-sidebar>
      <div class="flex flex-col min-h-screen">
        <header class="flex h-14 items-center gap-4 border-b bg-white px-4 lg:h-[60px] lg:px-6 sticky top-0 z-10 shadow-sm">
          <div class="w-full flex-1">
            <p class="text-sm text-gray-500">
              Welcome back, <span class="font-semibold text-gray-900">{{ authService.currentUser()?.name }}</span>
            </p>
          </div>
          <div class="flex items-center gap-3">
            <div class="flex items-center gap-2">
              <div class="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center text-white text-xs font-semibold">
                {{ authService.currentUser()?.avatar_initials || 'U' }}
              </div>
              <div class="hidden md:block">
                <p class="text-sm font-medium text-gray-900 leading-none">{{ authService.currentUser()?.name }}</p>
                <p class="text-xs text-gray-500">{{ authService.currentUser()?.farm_name }}</p>
              </div>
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
  authService = inject(AuthService);

  logout(): void {
    this.authService.logout();
  }
}
