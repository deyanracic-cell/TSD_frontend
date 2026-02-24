import { Injectable } from '@angular/core';

@Injectable()
export class TrademarkDataService {

  private _modeVal: string;
  get mode(): string {return this._modeVal};
  set mode(value: string){this._modeVal = value}

  private _trademarkDataVal: Array<Object>;
  get trademarkDataVal(): Array<Object> {return this._trademarkDataVal};
  set trademarkDataVal(value: Array<Object>){this._trademarkDataVal = value}

  private _trademarkListVal: Array<Object>;
  get trademarkListVal(): Array<Object> {return this._trademarkListVal};
  set trademarkListVal(value: Array<Object>){this._trademarkListVal = value}

  private _displayViewVal: string;
  get displayView(): string {return this._displayViewVal};
  set displayView(value: string){this._displayViewVal = value}

  private _chartVal: string;
  get chartVal(): string {return this._chartVal};
  set chartVal(value: string){this._chartVal = value}

  private _tableVals: Array<Object> = [
      {'mode': 'Товарооборот', 'vals': ['name', 'summa', 'summa_plan', 'summa_prog', 'summa_part']},
      {'mode': 'Проникновение', 'vals': ['name', 'customer_part', 'customer_part_prog']},
      {'mode': 'Маржа', 'vals': ['name', 'margin', 'margin_prog', 'margin_part']},
      ];
  get tableVals(): Array<Object> {return this._tableVals};

  private _tableHeadersVal: Array<Object> = [
      {'mode': 'Товарооборот', 'head': ['СТМ', 'ТО', 'План', 'Прогр', 'Доля']},
      {'mode': 'Проникновение', 'head': ['СТМ', 'Проникн', 'Прогр']},
      {'mode': 'Маржа', 'head': ['СТМ', 'Маржа', 'Прогр', 'Доля']},
    ];
  get tableHeaders(): Array<Object> {return this._tableHeadersVal};

  private _markChosenVal: string;
  get markChosen(): string {return this._markChosenVal};
  set markChosen(value: string){this._markChosenVal = value}

   private _datePickerVal: Array<Object> = [
      {'mode': 'Сегодня'},
      {'mode': 'Вчера'},
      {'mode': 'Месяц'},
    ];
  get datePickerVal(): Array<Object> {return this._datePickerVal};

  private _dateModeVal: string;
  get dateMode(): string {return this._dateModeVal};
  set dateMode(value: string){this._dateModeVal = value}


  constructor() { }

}
