import { Component, EventEmitter, Output, OnInit } from '@angular/core';

@Component({
    selector: 'calculator-for-inventory',
    templateUrl: './calculator.component.html'
})
export class CalculatorForInventory implements OnInit {

    @Output()
    changeOn = new EventEmitter();

    _showWindow: boolean;
    private _calcInput: string;
    private _result: string;
    private _title = '����������� �������� ������';
    private _errorMsg = '';

    ngOnInit(): void {
        this._showWindow = false;
        this._calcInput = '';
    }

    public showWindow(title: string, val = 0): void {
        this._showWindow = true;
        this._errorMsg = '';
        this._title = title;
        if (val !== 0) {
            this._calcInput = '' + val + '+';
        } else {
            this._calcInput = '';
        }
    }

    private calcInputValue(arg: string): void {
        this._calcInput += arg;
    }

    private calcInputValueReset(): void {
        this._errorMsg = '';
        this._calcInput = '';
    }

    private calcInputValueSlice(): void {
        this._calcInput = this._calcInput.substring(0, this._calcInput.length - 1);
    }

    private calcInputValueEval(): void {
      if (this._calcInput !== '') {
        try {
          this._calcInput = eval(this._calcInput).toString();
        } catch (e) {
          console.log(e);
        }
      } else {
        this._calcInput = '';
      }
    }

    private save(): void {
        this.calcInputValueEval();
        const intCalc: number = parseInt(this._calcInput, 10);

        if (intCalc < 0) {
          this._errorMsg = 'Получено отрицательное значение';
        } else {
          this._showWindow = false;
          this.changeOn.emit({
              value: intCalc
          });
        }
    }

    private cancel(): void {
        this._showWindow = false;
    }
}
