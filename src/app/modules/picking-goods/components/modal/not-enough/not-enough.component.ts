import { Component, Output, EventEmitter } from '@angular/core';

@Component({
    selector: 'not-enough',
    templateUrl: './not-enough.component.html'
})
export class NotEnoughComponent {

    @Output()
    changeOn = new EventEmitter();

    _showWindow: boolean;

    private txtBtn1: string;
    private txtBtn2: string;
    private wares: any;
    private quantity: number;
    private header: string;

    constructor() {
        this._showWindow = false;

        this.header = 'Не хватает позиций на паллете';
        this.txtBtn1 = 'Подтвердить';
        this.txtBtn2 = 'Отмена';

        this.wares = {};
        this.quantity = 0;
    }

    public open(wares: string, quantity: number): void {
        this.wares = wares;
        this.quantity = quantity;
        this._showWindow = true;
    }

    private confirm(): void {
        this.changeOn.emit({
            wares: this.wares,
            quantity: this.quantity
        });
        this._showWindow = false;
    }

    private close(): void {
        this._showWindow = false;
    }
}
