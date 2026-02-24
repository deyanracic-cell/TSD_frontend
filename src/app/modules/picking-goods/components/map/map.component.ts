import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { PickingService } from '../../services/picking.service';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { NewBarcodeTypes } from '../../../../models/barcode-types.model';

@Component({
    templateUrl: './map.component.html'
})
export class PickingGoodsMapComponent {

    header: string;
    headerFooter: string;
    goal: any;
    errorMsg: string;

    private strictMode: boolean;

    constructor(
        private pickingService: PickingService,
        private barcodeService: BarcodeService,
        private router: Router,
        private route: ActivatedRoute
    ) {
        this.errorMsg = '';
        this.strictMode = true; // мод задает обязательность сканирования паллета

        if (this.pickingService.activeMap === null) {
            this.goal = pickingService.activeMap;
            this.router.navigate(['picking'], {relativeTo: this.route.parent});
        } else {
            this.beginPicking();
        }
    }

    private beginPicking(): void {
        this.header = 'Пройдите к местоположению';
        this.headerFooter = 'и отсканируйте его ШК';
        this.goal = this.pickingService.activeMap;
    }

    handleListener(obs: any): void {
        this.errorMsg = '';

        this.barcodeService
            .identifyBarcode(obs.value)
            .subscribe(
                (res: any) => this.handleResponse(res),
                (err: any) => this.errorMsg = err
            );
    }

    onScan(value) {
      this.handleListener({value})
    }

    private handleResponse(res: any): void {
        if (res.error === false) {
            this.checkType(res);
        } else {
            this.errorMsg = res.mes;
        }
    }

    private checkType(data: any): void {
        if (data.barcodetype === NewBarcodeTypes.site) {
            if (data.barcode === this.goal['siteBarcode']) {
                if (this.strictMode) {
                    this.router.navigate(['pallet'], {relativeTo: this.route.parent});
                } else {
                    this.router.navigate(['picking'], {relativeTo: this.route.parent});
                }
            } else {
                this.errorMsg = 'Вы сканируете неверное местоположение';
            }
        } else {
            this.errorMsg = 'Отсканированн неверный тип штрихкода';
        }
    }
}
