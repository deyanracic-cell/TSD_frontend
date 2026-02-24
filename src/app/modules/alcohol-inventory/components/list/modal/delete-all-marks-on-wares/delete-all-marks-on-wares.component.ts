import { Component, OnInit, Output, EventEmitter } from '@angular/core';

@Component({
    selector: 'delete-all-marks',
    templateUrl: './delete-all-marks-on-wares.component.html'
})
export class DeleteAllMarksOnWaresComponent implements OnInit {

    @Output()
    event = new EventEmitter();

    _showWindow: boolean;
    private _waresid: number;
    private _waresName: string;

    public ngOnInit(): void {
        this._showWindow = false;
        this._waresName = '';
        this._waresid = 0;
    }

    public open(wares: any): void {
        this._waresid = wares.waresid;
        this._waresName = wares.waresname;
        this._showWindow = true;
    }

    public close(): void {
        this._showWindow = false;
    }

    private ok(): void {
        this.event.emit({
            value: true,
            code: this._waresid
        });
        this._showWindow = false;
    }

    private cancel(): void {
        this._showWindow = false;
    }
}
