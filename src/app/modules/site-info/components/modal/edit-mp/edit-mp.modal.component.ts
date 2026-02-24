import { Component, OnInit, EventEmitter, Output } from '@angular/core';

import { SiteInfoService } from '../../../../shared/services/site-info.service';

@Component({
    selector: 'edit-mp-modal',
    templateUrl: './edit-mp.modal.component.html'
})
export class EditMpModalComponent implements OnInit {

    @Output()
    changeOn: any = new EventEmitter();

    public showWindow: boolean;
    _barcode: string;
    private _mpBarcode: string;

    constructor(
        private _mpInfoResource: SiteInfoService
    ) {}

    ngOnInit(): any {
        this.showWindow = false;
        this._barcode = '';
    }

    scanBarcode(): void {
        // TODO приделать скан через фотоаппарат или через листенер
    }

    public open(mpBarcode: any): void {
        this._mpBarcode = mpBarcode;
        this._barcode = '';
        this.showWindow = true;
    }

    ok(): void {
        this.changeOn.emit({
            barcode: this._barcode,
            mpBarcode: this._mpBarcode
        });
        this.cancel();
    }

    public cancel(): void {
        this.showWindow = false;
    }
}
