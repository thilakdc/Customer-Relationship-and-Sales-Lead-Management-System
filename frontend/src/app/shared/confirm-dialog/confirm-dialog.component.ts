import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  template: `
    @if (open) {
      <div class="modal-backdrop-custom" role="presentation" (click)="cancel.emit()">
        <section class="modal-card-custom" role="alertdialog" aria-modal="true"
          [attr.aria-labelledby]="dialogTitleId" (click)="$event.stopPropagation()">
          <div class="eyebrow mb-2">Please confirm</div>
          <h2 class="h5 fw-bold" [id]="dialogTitleId">{{ title }}</h2>
          <p class="text-muted-custom mb-4">{{ message }}</p>
          <div class="d-flex justify-content-end gap-2">
            <button type="button" class="btn btn-outline-secondary" (click)="cancel.emit()">Cancel</button>
            <button type="button" class="btn btn-danger" (click)="confirmed.emit()">{{ confirmLabel }}</button>
          </div>
        </section>
      </div>
    }
  `
})
export class ConfirmDialogComponent {
  @Input() open = false;
  @Input() title = 'Confirm action';
  @Input() message = 'Are you sure you want to continue?';
  @Input() confirmLabel = 'Delete';
  @Output() confirmed = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  readonly dialogTitleId = `confirm-title-${Math.random().toString(36).slice(2)}`;
}
