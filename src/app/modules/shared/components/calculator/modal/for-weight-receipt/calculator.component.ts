import { Component, Output, EventEmitter, OnInit } from '@angular/core';

import { SystemMessageService } from '../../../../services/system-message.service'

@Component({
    selector: 'calculator-for-weight-receipt',
    templateUrl: './calculator.component.html',
    styleUrls: ["./calculator.component.css"],    
})
export class CalculatorReceiptForWeightComponent implements OnInit {

    @Output()
    changeOn = new EventEmitter();

    @Output()
    cancelOn = new EventEmitter();

    _showWindow: boolean;
    private _calculator: any;
    _calcData: any[];
    private _activeChunk: number;
    _errorMsg: string;
    _title = 'Калькулятор весового товара';

    ratio: string;
    ratioUse: boolean;
    ratioUnit: string;

    unlockZero: boolean;

    acceptBtnClass: string;

    constructor(
      private msgService: SystemMessageService
    ) { }

    ngOnInit(): void {
      this.init();
    }

    public init(): void {
      this._showWindow = false;
      this.acceptBtnClass = '';

      this.ratio = '';
      this.ratioUse = false;
      this.ratioUnit = '';

      this._calculator = {
        taraWeight: '',
        taraAmount: '',
        waresWeight: '',
        value: ''
      };
      this._errorMsg = '';
      this.initCalc();
    }

    private initCalc(): void {
      this._calcData = [];
      this.ratio = '1';
      for (let i = 0; i < 5; i++) {
        this._calcData[i] = {};
        this._calcData[i].input = '';
        this._calcData[i].class = '';
      }

      this._activeChunk = 3;
      this._calcData[3].class = 'selected-input';
    }

    /**
     * Метод вызывает весовой калькулятор.
     * @param title - заголовок окна
     * @param val - начальное значение веса товарной позиции
     * @param addPlus - добавить или нет знак "+" в инпут при открытии
     */
    public showWindow(title = '', val = 0, addPlus = true, additionalVal = 0, ratio = 1, ratioUnit = '', unlockZero = false): void {
      this._showWindow = true;
      this._errorMsg = '';
      if (title !== '') {
          this._title = title;
      }
      this.ratioUnit = ratioUnit;
      if (ratio > 1) {
        this.ratioUnit = ratioUnit;
        this.ratio = ratio.toString();
        this._calcData[3].input = (val * ratio).toString()
      } else if (val !== 0 && additionalVal !== 0) {
        this._calcData[3].input = val.toString() + '+' + additionalVal.toString()
      } else if (val === 0 && additionalVal !== 0) {
        this._calcData[3].input = additionalVal.toString();
      } else if (val !== 0) {
        this._calcData[3].input = val.toString();
      } else {
        this._calcData[3].input = '';
      }

      if (addPlus) {
        this._calcData[3].input += '+'
      }

      this.unlockZero = unlockZero;
    }

    private calcInputValue(value: string): void {
        if (value === '0'
            && !this._calcData[this._activeChunk].input.length && !this.unlockZero)
        {
          this._calcData[this._activeChunk].input += '0.'
          return  
        }
        if (value !== '0' || value === '0' && this._calcData[this._activeChunk].input.length || this.unlockZero) {
            this._calcData[this._activeChunk].input += value;
        }
    }

    private calcInputValueReset(): void {
        this._calcData[this._activeChunk].input = '';
    }

    private calcInputValueSlice(): void {
      if (this._calcData[this._activeChunk].input === '') {
        return
      }
      if (!this.unlockZero && this._calcData[this._activeChunk].input.length === 2 &&
          this._calcData[this._activeChunk].input.slice(1, 2) === '.')
      {
          this._calcData[this._activeChunk].input = ''
          return
      }
      this._calcData[this._activeChunk].input =
        this._calcData[this._activeChunk].input
            .substring(
              0,
              this._calcData[this._activeChunk].input.length - 1);
    }

    private calcInputValueEval(): void {
      if (this.checkFields() && this._activeChunk !== 3) {
        this._errorMsg = 'Не все поля заполнены или фокус стоит не в ручном вводе';
      } else if (this._activeChunk >= 4) {
        let temp: string = this._calcData[3].input;

        temp = '(' + this._calcData[4].input + ')' + '*' +
                '(' + this.ratio + ')';

        try {
          this._calcData[3].input = eval(temp).toString();
        } catch (e) {
          this.msgService.systemErrorMessage = 'Ошибка в выражении'
        }
      } else if (this._activeChunk !== 3) {
        let temp: string = this._calcData[3].input;

        temp = '(' + this._calcData[2].input + ')' + '-' +
               '(' + this._calcData[0].input + ')' + '*' +
               '(' + this._calcData[1].input + ')';

        try {
          this._calcData[3].input = eval(temp).toString();
        } catch (e) {
          this.msgService.systemErrorMessage = 'Ошибка в выражении'
        }
      }  else {
        try {
          this._calcData[3].input = eval(this._calcData[3].input).toString();
        } catch (e) {
          this.msgService.systemErrorMessage = 'Ошибка выражения ручного ввода'
        }
      }
    }

    private checkFields(): boolean {
      let isEmptyRadio = false;
      for (let i = 0; i++; i < 3) {
        if (this._calcData[i].input === '') {
          isEmptyRadio = true;
          break;
        }
      }
      return isEmptyRadio;
    }

    private setState(idx: number): void {
      this._activeChunk = idx;
      for (let i = 0; i < 5; i++) {
        this._calcData[i].class = '';
      }
      this._calcData[this._activeChunk].class = 'selected-input';
    }

    private multiply10(): void {
      try {
        this._calcData[3].input = eval('(' + this._calcData[3].input + ')' + '*' + '10').toString();
      } catch (e) {
        this._errorMsg = 'Ошибка выражения ручного ввода';
      }
    }

    private calcInputValueSign(value: string): void {
      if (value === '.' && !this._calcData[this._activeChunk].input.length) {
        this._calcData[this._activeChunk].input = '0.'
        return
      }
      this._calcData[this._activeChunk].input += value;
    }

    private save(): void {
        this.calcInputValueEval();
        const intCalc: number = parseFloat(this._calcData[3].input);

        if (intCalc < 0) {
          this._errorMsg = 'Получено отрицательное значение';
        } else if (isNaN(intCalc)) {
          this._showWindow = false;
          this.changeOn.emit({
              value: 0
          });
        } else {
          this._showWindow = false;
          if (Number.isInteger(intCalc)) {
            this.changeOn.emit({
              value: intCalc
            });
          } else {
            this.changeOn.emit({
              value: intCalc.toFixed(3)
            });
          }
        }
    }

    private cancel(): void {
        this._showWindow = false;
        this.cancelOn.emit();
    }
}
