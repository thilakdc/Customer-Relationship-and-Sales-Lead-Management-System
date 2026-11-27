import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `<span class="pill" [class]="badgeClass">{{ value.replace('_', ' ') }}</span>`,
  styles: [':host { display: inline-block; }']
})
export class StatusBadgeComponent {
  @Input({ required: true }) value = '';
  @Input() kind: 'status' | 'rating' | 'company' | 'activity' = 'status';

  get badgeClass(): string {
    const normalized = this.value.trim().toLowerCase().replaceAll('_', '-').replaceAll(' ', '-');
    return `pill badge-${normalized}`;
  }
}
