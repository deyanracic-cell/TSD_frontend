import { Component, OnInit, Output, EventEmitter } from '@angular/core';

import { WaresService } from '../../../../shared/services/wares.service';


@Component({
    selector: 'depth-modal',
    templateUrl: './depth.html',
    styleUrls: ['./depth.css'],
    providers: [
        WaresService
    ]
})
export class DepthModalComponent implements OnInit {

    @Output()
    changeOn = new EventEmitter();

    _amount = '';
    view: boolean;
    _showWindow: boolean;
    private _shortName:  string;

    constructor(
        private _waresService: WaresService
    ) {
        this._shortName = '';

    }

    setWaresInfo(): void {
        // определяем
        this.changeOn.emit({
            value: true,
            depth: this._amount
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

    // private setAmount(): void {
    //     this.changeOn.emit(this._amount);
    // }

}
