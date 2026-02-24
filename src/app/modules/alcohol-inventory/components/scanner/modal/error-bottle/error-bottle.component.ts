import { Component, EventEmitter, OnInit, Output } from '@angular/core';

@Component({
    selector: 'error-bottle',
    templateUrl: './error-bottle.component.html'
})
export class ErrorBottleComponent implements OnInit {

    @Output()
    changeOn = new EventEmitter();

    _showWindow: boolean;
    private _textHeader: string;
    private _btn: any;

    public ngOnInit(): void {
        this._showWindow = false;
        this._textHeader = 'Дублированная акцизная марка';
        this._btn = {
            one: 'Снять бутылку',
            two: 'Отменить и сканировать повторно'
        };
    }

    public open(): void {
        this._showWindow = true;
    }

    public close(): void {
        this._showWindow = false;
    }

    private pullOffBottle(): void {
        this.changeOn.emit({
            value: 'pull off'
        });
        this._showWindow = false;
    }

    private returnToScan(): void {
        this._showWindow = false;
    }
}
