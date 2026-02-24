import { Component, EventEmitter, Output, OnInit } from '@angular/core';
import { passBoolean } from "protractor/built/util";

@Component({
    selector: 'calculator-for-box-weight',
    templateUrl: './calculator.component.html',
    styleUrls: ['./calculator.component.css']
})
export class CalculatorForBoxWeightComponent implements OnInit {
    @Output()
    changeOn = new EventEmitter();

    @Output()
    cancelOn = new EventEmitter();

    _showWindow: boolean;
    _boxInput: string;
    public formulaString: string;
    public _oldCount: number;
    public bruttoCount: {};
    unlockZero: boolean;

    _calcInput: number;

    _saveLastInput: number;
    saveFormulaString = 0;
    _saveBox: string;
    curSign: string;
    saveDownSign: string;
    saveUpSign: string;


  get boxInput(): string {
    if (this._boxInput === undefined) {
      this._boxInput = '';
    }
    return this._boxInput
    }

    set boxInput(value: string) {
        this._boxInput = value;
        let lastSign = value.slice(-1);
        if (lastSign === '+' || lastSign === '-' || lastSign === '*') {
            return
        } else {
            this._calcInput = parseInt(eval(this._boxInput)) * this.ratio;
        }
    }


    _title: string;
    private _errorMsg = '';

    ratio: number;
    ratioUnit: string;
    ratioUse: boolean;
    public inputField: string;
    public calculationSign: string;
    public calcTotal: number;

    ngOnInit(): void {
        this.init();
    }

    public init(): void {
        this.bruttoCount = {
            'taraWeight': '',
            'taraAmount': '',
            'bruttoWeight': '',
            'totalWeight': ''
        };
        this._showWindow = false;
        this._calcInput = 0;
        this.calcTotal = 0;
        this._title = 'Калькулятор коробочного товара';
        this.ratioUnit = '';
        this.ratioUse = true;
        this.inputField = '';
        this._boxInput = '';
        this.calculationSign = '';
        this.formulaString = '';
        this.switchInput();
    }

    switchInput(): void {
        // if (this._calcInput && !this.ratioUse) {
        //   this.calcTotal+=this._calcInput
        // }
        this.ratioUse = !this.ratioUse;
      if (this.saveDownSign) {
        if (this.ratioUse) {
          this.curSign = this.saveDownSign;
        } else {
          this.saveDownSign = this.curSign;
        }
      } else {
        if (this.formulaString.indexOf('+') === 0 || this.formulaString.indexOf('-') === 0 || this.formulaString.indexOf('*') === 0) {
          this.curSign = this.formulaString.substring(0, 1)
        } else {
          this.curSign = this.calculationSign;
        }
      }
      if (this.formulaString) {
        this.formulaString = this.formulaString.substr(1)
      }
      if (this._calcInput || this.formulaString || this._calcInput === 0) {
        if (this.ratioUse) {
          this._saveBox = this._boxInput;
          this._boxInput = '';
          this._saveLastInput = this._calcInput;
          if (this.saveFormulaString) {
            this._calcInput = this.saveFormulaString;
          } else {
            this._calcInput = 0;
          }
          this.formulaString = '';
        } else {
          this.saveFormulaString = Number(this.formulaString);
          this._boxInput = this._saveBox;
          if (this._saveLastInput) {
            this._calcInput = this._saveLastInput;
          } else {
            this._calcInput = 0;
          }
          this.formulaString = '';
        }
        this.formulaString = this.curSign + this._calcInput;
      }
        if (this.calcTotal || this._oldCount) {
            const oldVal = this.calcTotal || this._oldCount;
            this.curSign = this.formulaString.slice(0, 1) === '+' || '-' || '*' ? '' : '+';
            this.formulaString = oldVal + this.curSign + this.formulaString;
            this.calcTotal = 0;
            this._oldCount = 0;
        }
        // this._calcInput = this.ratioUse ? 0 : this._calcInput;
        // this.calcTotal = this.ratioUse ? 0 : this._calcInput;
        // this._boxInput = this.ratioUse ? '' : this._boxInput;
        // this.formulaString = this.ratioUse ? this.formulaString : '';
        this.inputField = '';
        this.bruttoCount = {
            'taraWeight': '',
            'taraAmount': '',
            'bruttoWeight': '',
            'totalWeight': ''
        };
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
        this.calcTotal = this._oldCount;
        if (addPlus) {
            this.calculationSign = '+'
        }

        if (title !== '') {
            this._title = title;
        }
        // this._calcInput = this._oldCount;
        this.ratio = ratio;
        this.ratioUnit = ratioUnit;
        this.inputField = '';
        this.unlockZero = unlockZero;
    }

    public calcInputValue(value) {
        if (value !== '0' || value === '0' && (this.formulaString.length || this._boxInput.length) || this.unlockZero) {
            if (!this.inputField) {
                if (!this.ratioUse) {
                    this.boxInput += value;
                } else if (this.ratioUse) {
                    if ((parseInt(value) || value === '0') && (!this.formulaString && this.calcTotal)) {
                        return
                    } else {
                      if (this.formulaString === '+0' && value !== '.') {
                        this.formulaString = '+' + value;
                      } else {
                        this.formulaString += value
                      }
                    }
                }
            } else if (this.inputField && (parseInt(value) || value === '.' || value === '0')) {
                if (this.inputField === 'Вес тары') {
                    this.bruttoCount['taraWeight'] += value
                } else if (this.inputField === 'Кол-во тары') {
                    this.bruttoCount['taraAmount'] += value
                } else if (this.inputField === 'Брутто') {
                    this.bruttoCount['bruttoWeight'] += value
                }
                if (this.bruttoCount['taraWeight'] && this.bruttoCount['taraAmount'] && this.bruttoCount['bruttoWeight']) {
                    this.bruttoCount['totalWeight'] = (parseFloat(this.bruttoCount['bruttoWeight']) -
                        parseFloat(this.bruttoCount['taraAmount']) * parseFloat(this.bruttoCount['taraWeight'])).toString();
                }
            }
        }
    }

    calcInputValueReset() {
        this._oldCount = 0;
        this.clearValues();
    }

    calcInputValueEval() {
        if (!this.inputField) {
            if (!this.ratioUse) {
                this.calculateBoxesVal()
            } else {
                const firstSign = this.formulaString.slice(0, 1);
                if (parseFloat(firstSign) || firstSign === '0') {
                    this.calcTotal = eval(this.calcTotal.toString() + '+' + this.formulaString);
                } else {
                    this.calcTotal = eval(this.calcTotal.toString() + this.formulaString);
                }
                this.formulaString = ''
            }
        } else if (this.inputField) {
            let sign = this.formulaString.slice(0, 1) || '+';
            let weight = parseFloat(this.bruttoCount['totalWeight']);
            this.calcTotal = eval(this.calcTotal + sign + weight);
            this.bruttoCount = {
                'taraWeight': '',
                'taraAmount': '',
                'bruttoWeight': '',
                'totalWeight': ''
            };
            this.inputField = '';
            this.formulaString = ''
        }
    }

    calculateBoxesVal() {
        this.calcTotal = eval((this.calcTotal || this._oldCount) + this.calculationSign + this._calcInput);
        this.calcTotal = parseFloat(this.calcTotal.toFixed(4));
        this._calcInput = 0;
        this._boxInput = '';
    }

    calcInputValueSlice() {
        if (!this.inputField) {
            if (!this.ratioUse) {
                let str = this._boxInput.toString();
                if (str === "" || this._oldCount === 0) {
                    this.calculationSign = this.calculationSign.toString().slice(0, str.split('').length - 1) || '';
                    this._oldCount = 0;
                }
              this._boxInput = str.slice(0, str.split('').length - 1) || '';
                this.boxInput = this._boxInput;
            } else {
                if (this.calcTotal || this._oldCount) {
                    const val = this.calcTotal || this._oldCount;
                    const sign = this.formulaString.slice(0, 1) === '+' || '-' || '*' ? '' : '+';
                    this.formulaString = val + sign + this.formulaString;
                    this.calcTotal = 0;
                    this._oldCount = 0;
                }
                this.formulaString = this.formulaString.slice(0, this.formulaString.split('').length - 1) || '';
                if (!this.formulaString && this._calcInput) {
                    this.formulaString = (this.calculationSign || '+') + this._calcInput.toString().slice(0, this._calcInput.toString().split('').length - 1) || '';
                    this._calcInput = 0;
                }
            }
        } else if (this.inputField) {
            let str = '';
            if (this.inputField === 'Кол-во тары') {
                str = this.bruttoCount['taraAmount'];
                this.bruttoCount['taraAmount'] = str.slice(0, str.split('').length - 1) || '';
            } else if (this.inputField === 'Вес тары') {
                str = this.bruttoCount['taraWeight'];
                this.bruttoCount['taraWeight'] = str.slice(0, str.split('').length - 1) || '';
            } else if (this.inputField === 'Брутто') {
                str = this.bruttoCount['bruttoWeight'];
                this.bruttoCount['bruttoWeight'] = str.slice(0, str.split('').length - 1) || '';
            }
        }
    }

    public save(): void {
        this.calcInputValueEval();
        const intCalc: number = this.calcTotal;
        this.inputField = '';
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
          if (Number.isInteger(intCalc)) {
            this.changeOn.emit({
              value: intCalc
            });
          } else {
            this.changeOn.emit({
              value: intCalc.toPrecision(4)
            });
          }
        }
    }

    private clearValues() {
        this._boxInput = '';
        this.formulaString = '';
        this.calcTotal = 0;
        this._calcInput = 0;
        this.ratioUse = false;
        this.bruttoCount = {
            'taraWeight': '',
            'taraAmount': '',
            'bruttoWeight': '',
            'totalWeight': ''
        };
    }

    public cancel(): void {
        this._showWindow = false;
        this.cancelOn.emit();
        this.clearValues()
    }

    public setInputField(value) {
        this.inputField = value
    }

    public valueExists(): boolean {
        let resp = true;
        if ((this._calcInput || this.formulaString || this.calcTotal) || this.unlockZero) {
            resp = false
        }
        return resp;
    }

    public valueBackspace(): boolean {
        if ((this._calcInput || this.formulaString || this.calcTotal) || this.unlockZero || this._oldCount >= 1) {
             return false;
        }
        return true;
  }

    public checkSign(): boolean {
        if (this.formulaString === '' && this.ratioUse) {
            return true;
        }
       return false;
  }


}
