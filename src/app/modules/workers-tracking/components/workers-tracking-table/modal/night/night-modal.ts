import { Component, OnInit, Output, EventEmitter } from '@angular/core';

@Component({
    selector: 'app-night-modal',
    templateUrl: './night-modal.html'
})
export class NightModalComponent implements OnInit {

    @Output()
    changeOn = new EventEmitter();

    _showWindow: boolean;
    _amount = '';
    _data: any;
    constructor() {

    }

    ngOnInit(): any {
        this._showWindow = false;
    }

    addToAmount(x: string): void {
        this._amount += x.toString();
    }

    clearAmount(): void {
        this._amount = '';
    }

    cancel() {
        this._showWindow = false;
    }

    private setAmount(): void {
        this.changeOn.emit(this._amount);
    }

    public open(x: any) {
        this._showWindow = true;
        this._data = x;
        this._amount = '';
    }

    setTimeNight(): void {
        const params: any = {
            code: this._data.code,
            type: null, // 'Н',
            presence: null,
            night: parseInt(this._amount, 10),
            day: 1,
            timeStart: null,
            timeEnd: null
        };

        // эмитим событие, которое перехватит наш компонент-родитель
        this.changeOn.emit({
            isForType: true,
            params: params
        });

        this._showWindow = false;
    }

}
