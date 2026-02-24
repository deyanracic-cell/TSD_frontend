import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class StoreService {

  flowMode = false;
  flowModeState: 'Поточный' | 'Не поточный' = 'Не поточный';

  constructor() { }

  changeScanModeState() {
    this.flowMode = !this.flowMode;
    this.flowModeState = this.flowMode ? 'Поточный' : 'Не поточный';
  }
}
