import { Component, OnInit, Output, EventEmitter } from '@angular/core';

import { WaresService } from '../../../../shared/services/wares.service';


@Component({
    selector: 'face-modal',
    templateUrl: './face.html',
    styleUrls: ["./face.css"],
    providers: [
        WaresService
    ]
})
export class FaceModalComponent implements OnInit {

    @Output()
    changeOn = new EventEmitter();

    _amount = '';
    _showWindow: boolean;
    view: boolean;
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
            face: this._amount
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

}
