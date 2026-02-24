import { Component, Output, EventEmitter, OnInit } from "@angular/core";

@Component({
    selector: 'calculator-weight-for-inventory',
    templateUrl: './calculator-weight.component.html'
})
export class CalculatorWeightForInventory implements OnInit {

    @Output()
    changeOn = new EventEmitter();

    _showWindow: boolean;
    private _calculator: any;
    private _calcData: any[];
    private _activeChunk: number;
    private _errorMsg: string;
    private _title = 'Калькулятор весового товара';
    private _maxLengthOfTitle = 30;

    ngOnInit(): void {
        this._showWindow = false;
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
      for(let i = 0; i < 4; i++) {
        this._calcData[i] = {};
        this._calcData[i].input = '';
        this._calcData[i].class = 'btn-primary';
      }

      this._activeChunk = 3;
      this._calcData[3].class = 'btn-success';
      this._calcData[0].text = 'Вес тары';
      this._calcData[1].text = 'Кол-во тары';
      this._calcData[2].text = 'Брутто';
    }

    public showWindow(title: string, val = 0): void {
        this._showWindow = true;
        this._errorMsg = '';
        this._title = title.substr(0, this._maxLengthOfTitle);
        if (val !== 0) {
            this._calcData[3].input = '' + val + '+';
        } else {
            this._calcData[3].input = '';
        }
    }

    private calcInputValue(arg: string): void {
        this._calcData[this._activeChunk].input += arg;
    }

    private calcInputValueReset(): void {
        this._calcData[this._activeChunk].input = '';
    }

    private calcInputValueSlice(): void {
      if (this._calcData[this._activeChunk].input !== '') {
        this._calcData[this._activeChunk].input =
        this._calcData[this._activeChunk].input
            .substring(
              0,
              this._calcData[this._activeChunk].input.length - 1
            );
      }
    }

    private calcInputValueEval(): void {
      if (this.checkFields() && this._activeChunk !== 3) {
        this._errorMsg = 'Не все поля заполнены или фокус стоит не в ручном вводе';
      } else if (this._activeChunk !== 3) {
        let temp: string = this._calcData[3].input;

        temp = '(' + this._calcData[2].input + ')' + '-' +
               '(' + this._calcData[0].input + ')' + '*' +
               '(' + this._calcData[1].input + ')' ;

        try {
          this._calcData[3].input = eval(temp).toString();
        } catch (e) {
          this._errorMsg = 'Ошибка в выражении';
        }
      } else {
        try {
          this._calcData[3].input = eval(this._calcData[3].input).toString();
        } catch (e) {
          this._errorMsg = 'Ошибка выражения ручного ввода';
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
      for (let i = 0; i < 4; i++) {
        this._calcData[i].class = 'btn-primary';
      }
      this._calcData[this._activeChunk].class = 'btn-success';
    }

    private multiply10(): void {
      try {
        this._calcData[3].input = eval('(' + this._calcData[3].input + ')' + '*' + '10');
      } catch (e) {
        this._errorMsg = 'Ошибка выражения ручного ввода';
      }
    }

    private calcInputValueSign(value: string): void {
      this._calcData[this._activeChunk].input += value;
    }

    private save(): void {
        this.calcInputValueEval();
        const intCalc: number = parseFloat(this._calcData[3].input);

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
