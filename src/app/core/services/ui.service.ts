import { Injectable, signal, computed } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class UiService {
  private _loading = signal(false);
  private _requests = 0;
  private _error = signal<string | null>(null);

  loading = computed(() => this._loading());
  error = computed(() => this._error());

  showLoader() {
    this._requests++;

    if (this._requests === 1) {
      this._loading.set(true);
    }
  }

  hideLoader() {
    this._requests--;

    if (this._requests <= 0) {
      this._requests = 0;
      this._loading.set(false);
    }
  }
  setError(message: string) {
    this._error.set(message);
    setTimeout(() => this._error.set(null), 3000);
  }
}
