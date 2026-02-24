import { Injectable } from '@angular/core';
import { DataPickerResult } from '../models/ware';

@Injectable({
  providedIn: 'root'
})
export class StoreService {
  shelfLife: Date = null;

  datepicker: boolean;
  datepickerState: 'С вводом даты' | 'Без ввода даты' = 'Без ввода даты';
  datapickerResult: DataPickerResult = null;

  flowMode = false;
  flowModeState: 'Поточный' | 'Не поточный' = 'Не поточный';

  constructor() { }

  changeDatepickerState() {
    this.datepicker = !this.datepicker;
    this.datepickerState = this.datepicker ? 'С вводом даты' : 'Без ввода даты';
    if (!this.datepicker) {
      this.shelfLife = null;
    }
  }

  changeScanModeState() {
    this.flowMode = !this.flowMode;
    this.flowModeState = this.flowMode ? 'Поточный' : 'Не поточный';
  }
}
