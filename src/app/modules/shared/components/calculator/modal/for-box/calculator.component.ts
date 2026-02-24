import { Component, EventEmitter, Output, OnInit } from '@angular/core';
import { passBoolean } from "protractor/built/util";

@Component({
    selector: 'calculator-for-box',
    templateUrl: './calculator.component.html',
    styleUrls: ['./calculator.component.css']
})
export class CalculatorForBoxComponent implements OnInit {
    @Output()
    changeOn = new EventEmitter();

    @Output()
    cancelOn = new EventEmitter();

    _showWindow: boolean;
    _boxInput: string;
    public formulaString: string;
    public _oldCount: number;
    unlockZero: boolean;

    _calcInput: number;


    get boxInput(): string {
        return this._boxInput
    }

    set boxInput(value: string) {
        this._boxInput = value;
        const lastSign = value.slice(-1);
        if (lastSign === '+' || lastSign === '-' || lastSign === '*') {
            return
        } else {
            this._calcInput = parseInt(eval(this._boxInput)) * this.ratio;
        }
    }

    // get calcInput(): number {return this._calcInput}
    // set calcInput(value: number) {this._calcInput = parseInt(value.toString())}

    private _result: string;
    _title: string;
    private _errorMsg = '';

    ratio: number;
    ratioUnit: string;
    ratioCalcInput: string;
    ratioUse: boolean;
    public calculationSign: string;
    public calcTotal: number;

    // private _calcSign: string;

    ngOnInit(): void {
        this.init();
    }

    public init(): void {
        this._showWindow = false;
        this._calcInput = 0;
        this.calcTotal = 0;
        this._title = 'Калькулятор коробочного товара';
        this.ratioUnit = '';
        this.ratioUse = false;
        this._boxInput = '';
        this.calculationSign = '';
        this.formulaString = '';
    }

    switchInput(): void {
        this.ratioUse = !this.ratioUse;
        this.formulaString = this.ratioUse ? this.formulaString : '';
    }

    /**
     * Метод вызывает представление калькулятора
     * @param title - заголовок
     * @param val - начальное значение количева товарной позиции
     * @param addPlus - модификатор добавление знака "+" в инпут при открытии формы
     */
    public showWindow(title = '', val = 0, addPlus = true, ratio = 1, ratioUnit = '', unlockZero = false): void {
        this._showWindow = true;
        this._errorMsg = '';
        this._oldCount = val;
        // this.calcTotal = this._oldCount;
        if (addPlus) {
            this.calculationSign = '+'
        }

        if (title !== '') {
            this._title = title;
        }
        // this._calcInput = this._oldCount;
        this.ratio = ratio;
        this.ratioUnit = ratioUnit;
        this.unlockZero = unlockZero;
    }

    public calcInputValue(value) {
        if (value !== '0' || value === '0' && (this.formulaString.length || this._boxInput.length) || this.unlockZero) {
            if (!this.ratioUse) {
                this.boxInput += value;
            } else if (this.ratioUse) {
                if ((parseInt(value) && (!this.formulaString && this.calcTotal))) {
                    return
                } else {
                    this.formulaString += value
                }
            }
        }
    }

    calcInputValueReset() {
        this._oldCount = 0;
        this.calcTotal = 0;
        this._calcInput = 0;
        this._boxInput = '';
        this.formulaString = '';
    }

    calcInputValueEval() {
        console.log((this.formulaString || ''))
        this.calcTotal = eval((this.calcTotal || this._oldCount || '').toString() + (this.formulaString || '') + (this.calculationSign || '+') + (this._calcInput || '0'));
        this.clearValues()
    }

    private clearValues() {
        this._boxInput = '';
        this.formulaString = '';
        this.ratioUse = false;
        this._calcInput = 0;
    }

    calcInputValueSlice() {
        if (!this.ratioUse) {
            let str = this._boxInput.toString();
            if (str === "" || this._oldCount === 0) {
              this.calculationSign = this.calculationSign.toString().slice(0, str.split('').length - 1) || '';
              this._oldCount = 0;
            }
          this._boxInput = str.slice(0, str.split('').length - 1) || '';
          this.boxInput = this._boxInput;
        } else {
            this.formulaString = this.formulaString.slice(0, this.formulaString.split('').length - 1) || '';
            if (!this.formulaString && this._calcInput) {
                this.formulaString = (this.calculationSign || '+') + this._calcInput.toString().slice(0, this._calcInput.toString().split('').length - 1) || '';
                this._calcInput = 0;
            } else if (!this.formulaString && (this.calcTotal || this._oldCount)) {
                const val = this.calcTotal || this._oldCount;
                this.calcTotal = 0;
                this._oldCount = 0;
                this.formulaString = ((this.calculationSign || '+') + val.toString().slice(0, val.toString().split('').length - 1)) || ''
            }
        }
    }

    public save(): void {
        this.calcInputValueEval();
        const intCalc: number = this.calcTotal;
        this._boxInput = '';
        this.formulaString = '';
        this.calcTotal = 0;
        this.ratioUse = false;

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

  public valueBackspace(): boolean {
    if ((this._calcInput || this.formulaString || this.calcTotal) || this.unlockZero || this._oldCount >= 1) {
      return false;
    }
    return true;
  }
  public cancel(): void {
        this._boxInput = '';
        this.formulaString = '';
        this._calcInput = 0;
        this.calcTotal = 0;
        this.ratioUse = false;
        this._showWindow = false;
        this.cancelOn.emit();
    }

    public valueExists(): boolean {
        if ((this._calcInput || this.formulaString || this.calcTotal) || this.unlockZero) {
            return false;
        }
        return true;
    }
}
