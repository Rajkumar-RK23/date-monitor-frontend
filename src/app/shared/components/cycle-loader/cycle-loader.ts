import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-cycle-loader',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (active) {
      <div class="cycle-loader-overlay" role="status" aria-live="polite">
        <div class="loader-card">
          <div class="cycle-orbit">
            <svg viewBox="0 0 80 80" class="orbit-svg">
              <circle cx="40" cy="40" r="32" class="orbit-track"></circle>
              <circle cx="40" cy="40" r="32" class="orbit-arc"></circle>
            </svg>
            <div class="petal-drop" aria-hidden="true">
              <svg viewBox="0 0 32 32" class="drop-svg">
                <path
                  d="M16 3C16 3 6 13.8 6 20.5C6 26.2 10.5 30 16 30C21.5 30 26 26.2 26 20.5C26 13.8 16 3 16 3Z"
                />
              </svg>
            </div>
          </div>
          <p class="loader-label">{{ label }}</p>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .cycle-loader-overlay {
        position: fixed;
        inset: 0;
        background: rgba(252, 249, 246, 0.72);
        backdrop-filter: blur(8px);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1400;
        animation: dmFadeIn 0.2s ease both;
      }

      .loader-card {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 14px;
        padding: 28px 34px;
        border-radius: 24px;
        background: rgba(255, 255, 255, 0.92);
        border: 1px solid var(--border-soft);
        box-shadow: var(--shadow-md);
      }

      .cycle-orbit {
        position: relative;
        width: 74px;
        height: 74px;
      }

      .orbit-svg {
        width: 100%;
        height: 100%;
        animation: orbitSpin 1.6s linear infinite;
      }

      .orbit-track {
        fill: none;
        stroke: #f3eaf7;
        stroke-width: 5;
      }

      .orbit-arc {
        fill: none;
        stroke: #d97b8c;
        stroke-width: 5;
        stroke-linecap: round;
        stroke-dasharray: 90 120;
      }

      .petal-drop {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        animation: petalPulse 1.6s ease-in-out infinite;
      }

      .drop-svg {
        width: 24px;
        height: 24px;
        fill: #d97b8c;
      }

      .loader-label {
        font-family: var(--font-display);
        font-size: 0.92rem;
        font-weight: 600;
        color: var(--text-plum);
      }

      @keyframes orbitSpin {
        to {
          transform: rotate(360deg);
        }
      }

      @keyframes petalPulse {
        0%,
        100% {
          transform: scale(0.92);
          opacity: 0.85;
        }
        50% {
          transform: scale(1.08);
          opacity: 1;
        }
      }
    `,
  ],
})
export class CycleLoaderComponent {
  @Input() active = false;
  @Input() label = 'Preparing your cycle space...';
}
