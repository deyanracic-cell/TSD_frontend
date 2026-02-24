import { Component, OnInit, Output, EventEmitter } from '@angular/core';

import { WaresService } from '../../../../shared/services/wares.service';


@Component({
    selector: 'capacity-modal',
    templateUrl: './capacity.html',
    styleUrls: ['./capacity.css'],
    providers: [
        WaresService
    ]
})
export class CapacityModalComponent implements OnInit {

    @Output()
    changeOn = new EventEmitter();

    _amount = '';
    view: boolean;
    _showWindow: boolean;
    private _data: any;
    private _type = 'Явка';
    private _shortName:  string;
    private _timeList: any;
    private _first: boolean;
    private _startTime: any;
    private _endTime: any;
    private _dateEnd: any;

    constructor(
        private _waresService: WaresService
    ) {
        this._shortName = '';

    }

    setWaresInfo(): void {
        // определяем
        this.changeOn.emit({
            value: true,
            capacity: this._amount
        });
        this._showWindow = false;
    }

    ngOnInit(): any {
        this._showWindow = false;
    }

    cancel() {
        this._showWindow = false;
    }

    public open(x: any, y: any) {
      (y === 'шт') ? this.view = false : this.view = true;
      this._amount = '';
      this._showWindow = true;
    }

    addToAmount(x: string): void {
        this._amount += x.toString();
    }

    clearAmount(): void {
        this._amount = '';
    }

    private setAmount(): void {
        this.changeOn.emit(this._amount);
    }

}
