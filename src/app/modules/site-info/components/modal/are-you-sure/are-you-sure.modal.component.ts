import { Component, OnInit, Output, EventEmitter } from '@angular/core';

import { SiteInfoService } from '../../../../shared/services/site-info.service';

@Component({
    selector: 'are-you-sure-modal',
    templateUrl: './are-you-sure.modal.component.html'
})
export class AreYouSureModalComponent implements OnInit {

    @Output()
    changeOnAreYouSure = new EventEmitter();

    public showWindow: boolean;
    _pallet: any;

    constructor(
        private _mpInfoResource: SiteInfoService
    ) {}

    ngOnInit(): any {
        this.showWindow = false;
    }

    ok() {
        this.changeOnAreYouSure.emit({
            pallet: this._pallet
        });

        // this._mpInfoResource
        //     .movePalletToTrashbin(this._pallet)
        //     .subscribe(
        //         (res: any) => console.log(res),
        //         (err: any) => console.error(err)
        //     );
        this.cancel();
    };

    cancel() {
        this.showWindow = false;
    }

    public open(barcode: string) {
        this._pallet = barcode;
        this.showWindow = true;
    }
}
