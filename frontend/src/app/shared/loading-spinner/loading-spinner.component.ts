import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  template: `
    @if (show) {
      <div class="d-flex align-items-center justify-content-center gap-2 py-4 text-muted-custom"
        role="status" aria-live="polite">
        <span class="spinner-border spinner-border-sm text-primary" aria-hidden="true"></span>
        <span>{{ label }}</span>
      </div>
    }
  `
})
export class LoadingSpinnerComponent {
  @Input() show = false;
  @Input() label = 'Loading CRM data…';
}
