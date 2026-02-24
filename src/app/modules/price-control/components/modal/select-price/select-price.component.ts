import { Component, OnInit } from '@angular/core';

@Component({
    selector: 'select-price',
    templateUrl: './select-price.component.html'
})
export class PriceControlSelectPriceComponent implements OnInit {

    _showWindow: boolean;
    _wares: any;

    constructor() {}

    public ngOnInit(): void {
        this._showWindow = false;
    }

    public openWindow(wares: any): void {
        this._wares = wares;
        this._showWindow = true;
    }

    public closeWindow(): void {
        this._showWindow = false;
    }

    ok(): void {
        this._showWindow = false;
    }
}
