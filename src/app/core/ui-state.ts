import { Injectable, signal } from '@angular/core';

/** Open/closed state of the overlays that load on demand (chat panel, command palette). */
@Injectable({ providedIn: 'root' })
export class UiState {
  readonly chatOpen = signal(false);
  readonly paletteOpen = signal(false);
}
