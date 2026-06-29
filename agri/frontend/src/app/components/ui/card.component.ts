import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="rounded-lg border bg-card text-card-foreground shadow-sm">
      <div class="flex flex-col space-y-1.5 p-6">
        <h3 class="font-semibold leading-none tracking-tight">
          <ng-content select="[card-title]"></ng-content>
        </h3>
        <p class="text-sm text-muted-foreground">
          <ng-content select="[card-description]"></ng-content>
        </p>
      </div>
      <div class="p-6 pt-0">
        <ng-content></ng-content>
      </div>
      <div class="flex items-center p-6 pt-0">
        <ng-content select="[card-footer]"></ng-content>
      </div>
    </div>
  `
})
export class CardComponent {}
