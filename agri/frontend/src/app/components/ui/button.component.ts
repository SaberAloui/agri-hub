import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-button',
  standalone: true,
  templateUrl: './button.component.html',
  styleUrl: './button.component.css',
})
export class ButtonComponent {
  @Input() size: 'sm' | 'lg' | 'icon' | 'default' = 'default';
  @Input() variant: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link' = 'default';

  get sizeClass(): string {
    switch (this.size) {
      case 'sm': return 'h-9 px-3';
      case 'lg': return 'h-11 px-8';
      case 'icon': return 'h-10 w-10';
      default: return 'h-10 px-4 py-2';
    }
  }

  get variantClass(): string {
    switch (this.variant) {
      case 'destructive': return 'bg-destructive text-destructive-foreground hover:bg-destructive/90';
      case 'outline': return 'border border-input bg-background hover:bg-accent hover:text-accent-foreground';
      case 'secondary': return 'bg-secondary text-secondary-foreground hover:bg-secondary/80';
      case 'ghost': return 'hover:bg-accent hover:text-accent-foreground';
      case 'link': return 'text-primary underline-offset-4 hover:underline';
      default: return 'bg-primary text-primary-foreground hover:bg-primary/90';
    }
  }
}
