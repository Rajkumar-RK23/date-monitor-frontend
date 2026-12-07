import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (open) {
      <div class="dialog-backdrop" (click)="cancelled.emit()" role="dialog" aria-modal="true">
        <div class="dialog-panel dm-card" (click)="$event.stopPropagation()">
          <div class="dialog-icon">⚠️</div>
          <h3>{{ title }}</h3>
          <p>{{ message }}</p>
          <div class="dialog-actions">
            <button type="button" class="dm-btn dm-btn-ghost" (click)="cancelled.emit()">
              {{ cancelLabel }}
            </button>
            <button
              type="button"
              class="dm-btn dm-btn-danger"
              [disabled]="loading"
              (click)="confirmed.emit()"
            >
              {{ loading ? 'Please wait...' : confirmLabel }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .dialog-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(46, 26, 54, 0.42);
        backdrop-filter: blur(4px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        z-index: 1200;
        animation: dmFadeIn 0.2s ease both;
      }

      .dialog-panel {
        max-width: 420px;
        width: 100%;
        text-align: center;
        animation: dmFadeSlideUp 0.24s cubic-bezier(0.22, 1, 0.36, 1) both;

        .dialog-icon {
          font-size: 2rem;
          margin-bottom: 10px;
        }

        h3 {
          font-size: 1.2rem;
          margin-bottom: 8px;
        }

        p {
          color: var(--text-muted);
          font-size: 0.925rem;
          margin-bottom: 22px;
        }
      }

      .dialog-actions {
        display: flex;
        justify-content: center;
        gap: 12px;
      }
    `,
  ],
})
export class ConfirmDialogComponent {
  @Input() open = false;
  @Input() title = 'Confirm Action';
  @Input() message = 'Are you sure you want to proceed?';
  @Input() confirmLabel = 'Confirm';
  @Input() cancelLabel = 'Cancel';
  @Input() loading = false;

  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();
}
