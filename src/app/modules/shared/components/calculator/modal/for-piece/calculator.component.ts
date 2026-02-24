import { Component, EventEmitter, Output, OnInit } from '@angular/core';

@Component({
    selector: 'calculator-for-piece',
    templateUrl: './calculator.component.html'
})
export class CalculatorForPieceComponent implements OnInit {

    @Output()
    changeOn = new EventEmitter();

    @Output()
    cancelOn = new EventEmitter();

    _showWindow: boolean;

    _calcInput: string;
    get calcInput(): string {
        if (this.ratioUse) {
            return this.ratioCalcInput
        }

        return this._calcInput
    }
    set calcInput(value: string) {
        if (this.ratioUse) {
            this.ratioCalcInput = value
            this._calcInput = (parseInt(value, 10) * this.ratio).toString()
        } else {
            this._calcInput = value
        }
    }

    private _result: string;
    _title: string;
    private _errorMsg = '';

    ratio: number
    ratioUnit: string
    ratioCalcInput: string
    ratioUse: boolean
    unlockZero: boolean;

    ngOnInit(): void {
      this.init();
    }

    public init(): void {
      this._showWindow = false;
      this.calcInput = '';
      this._title = 'Калькулятор штучного товара';
      this.ratioUnit = ''
      this.ratioUse = false
    }

    switchInput(): void {
        this.ratioUse = !this.ratioUse
    }

    /**
     * Метод вызывает представление калькулятора
     * @param title - заголовок
     * @param val - начальное значение количева товарной позиции
     * @param addPlus - модификатор добавление знака "+" в инпут при открытии формы
     */
    public showWindow(title = '', val = 0, addPlus = true, ratio = 1, ratioUnit = '', unlockZero = false, flag_num?): void {
        this._showWindow = true;
        this._errorMsg = '';

        if (title !== '') {
            this._title = title;
        }

      if (flag_num === true && val === 1) {
        val = 1;
      }
      if (val === 1 && flag_num === false) {
        val = 0;
      }

      if (addPlus) {
        this.calcInput = '' + val * ratio + '+';
      } else {
        this.calcInput = '' + val * ratio;
      }

        this.ratio = ratio;
        this.ratioUnit = ratioUnit;
        this.unlockZero = unlockZero;
    }

  public valueBackspace(): boolean {
    if (this._calcInput === '0+' || this._calcInput.split('+')[1] === '') {
      return true;
    } else {
      return false;
    }
  }

  public valueEnter(): boolean {
    if (this._calcInput.split('+')[1] === '') {
      return true;
    } else {
      return false;
    }
  }


  calcInputValue(arg: string): void {
        if (!(arg === '0' && this.calcInput === '') || this.unlockZero) {
            this.calcInput += arg;
        }
    }

    calcInputValueReset(): void {
        this._errorMsg = '';
        // this.calcInput = '';
        this.ratioCalcInput = ''
        this._calcInput = ''
    }

    private calcInputValueSlice(): void {
        this.calcInput = this.calcInput.substring(0, this.calcInput.length - 1);
    }

    private calcInputValueEval(): void {
      if (this.calcInput !== '') {
        try {
          let input = this.calcInput;
          const test = this.calcInput.match(/^([0-9+-/*]+)([+-/*]+)$/);
          if (test) {
            input = test[1];
          }
          this.calcInput = eval(input).toString();
        } catch (e) {
          console.error(e);
        }
      } else {
        this.calcInput = '';
      }
    }

    private save(): void {
        this.calcInputValueEval();
        const intCalc: number = parseInt(this.calcInput, 10);

        if (intCalc < 0) {
          this._errorMsg = 'Получено отрицательное значение';
        } else if (isNaN(intCalc)) {
            this._showWindow = false;
            this.changeOn.emit({
                value: 0
            });
        } else {
          this._showWindow = false;
          this.changeOn.emit({
              value: intCalc
          });
        }
    }

    private cancel(): void {
        this.cancelOn.emit();
        this._showWindow = false;
    }
}
