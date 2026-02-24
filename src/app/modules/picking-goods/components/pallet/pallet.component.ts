import { Component, ViewChild, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { PickingService } from '../../services/picking.service';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { NewBarcodeTypes } from '../../../../models/barcode-types.model';
import { AreYouSureComponent } from '../../../shared/components/are-you-sure/are-you-sure.component';
import { SiteInfoService } from '../../../shared/services/site-info.service';
import { QueryProgressBarComponent } from '../../../shared/components/query-progress-bar/query-progress-bar.component';

@Component({
    styleUrls: ['./pallet.component.css'],
    templateUrl: './pallet.component.html'
})
export class PickingGoodsPalletComponent implements OnInit {

    @ViewChild(AreYouSureComponent)
    areYouSure: AreYouSureComponent;

    @ViewChild(QueryProgressBarComponent)
    qpb: QueryProgressBarComponent;

    errorMsg: string;
    btn: string;
    palletNumber: number;

    constructor (
        public pickingService: PickingService,
        private barcodeService: BarcodeService,
        private router: Router,
        private route: ActivatedRoute,
        private siteInfoComponent: SiteInfoService
    ) {}

    private handleError(msg: string): void {
        this.errorMsg = msg;
        this.palletNumber = null;
        this.qpb.hideBar();
    }

    ngOnInit(): void {
        this.errorMsg = '';
        this.btn = '';
        this.getPalletNumber();
    }

    private getPalletNumber(): void {
        this.barcodeService
            .identifyBarcode(this.pickingService.activeMap['palletBarcode'])
            .subscribe(
                (res: any) => this.handleGetPalletNumberAnswer(res)
            )
    }

    private handleGetPalletNumberAnswer(ans: Object): void {
        this.palletNumber = ans['data'].position;
    }

    handlePalletBarcode (event: any): void {
        this.errorMsg = '';
        this.qpb.showBar();

        this.barcodeService
            .identifyBarcode(event.value)
            .subscribe(
                (res: any) => this.handleIdentifyBarcodeAnswer(res),
                (err: any) => this.handleError(err)
            );
    }

    private handleIdentifyBarcodeAnswer(ans: Object): void {
        if (ans['error'] === false) {
            this.checkBarcode(ans);
        } else {
            this.handleError(ans['mes']);
        }
    }

    private checkBarcode (data: any): void {
        if (data.barcodetype === NewBarcodeTypes.pallet) {
            if (data.barcode === this.pickingService.activeMap['palletBarcode']) {
                this.router.navigate(['picking-list'], {relativeTo: this.route.parent});
            } else {
                this.errorMsg = 'Отсканирована не та паллета';
                this.qpb.hideBar();
            }
        }
    }

    handlePalletIsNotExist(): void {
        this.areYouSure.open(
            'Подтверждение действия',
            'Вы уверены, что паллета со штрихкодом ' + this.pickingService.activeMap['palletBarcode'] + ' нет на данном МП?');
    }

    handleAreYouSure(event: Object): void {
        if (event['value'] === true) {
            this.btn = 'disabled';
            this.removePalletFromSite();
        }
    }

    private removePalletFromSite(): void {
        this.qpb.showBar();

        this.siteInfoComponent
            .movePalletToTrashbin(this.pickingService.activeMap['palletBarcode'])
            .subscribe(
                (res: any) => this.handleMovePalletToTrashbin(res),
                (err: any) => this.handleError(err)
            );
    }

    private handleMovePalletToTrashbin(ans: Object): void {
        if (ans['error'] === 'false') {
            this.router.navigate(['create-route'], {relativeTo: this.route.parent});
        } else {
            this.btn = '';
            this.handleError(ans['mes']);
        }
    }
}
