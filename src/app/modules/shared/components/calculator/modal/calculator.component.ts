import { Component, EventEmitter, Output } from '@angular/core';

@Component({
    selector: 'calculator-modal',
    templateUrl: './calculator.component.html'
})
export class CalculatorModalComponent {

    @Output()
    changeOn = new EventEmitter();

    _amount = '';
    _showWindow = false;
    _header = '';

    constructor() {
      this._header = '';
    }

    private addToAmount(x: string): void {
        if (this._amount === '0') {
            this._amount = x.toString();
        } else {
            this._amount += x.toString();
        }
    }

    private clearAmount(): void {
        this._amount = '';
    }

    private setAmount(): void {
        this.changeOn.emit({
          value: this._amount
        });
        this._showWindow = false;
    }

    public openWindow(header: string): void {
      this._showWindow = true;
      this._header = header;
      this._amount = '';
    }
}
