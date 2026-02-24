import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { BarcodeService } from '../../../shared/services/barcode.service';
import { NewBarcodeTypes } from '../../../../models/barcode-types.model';
import { AcceptanceService } from '../../services/acceptance.service';
import { PalletService } from '../../../shared/services/pallet.service';
import { QueryProgressBarComponent } from '../../../shared/components/query-progress-bar/query-progress-bar.component';
import {CalcCommonComponent} from '../../../shared/components/calculator/calc-common/calc-common.component';

@Component({
    templateUrl: './scanner.component.html'
})
export class AcceptanceScannerComponent implements OnInit {

    // @ViewChild(CalculatorForPieceComponent)
    // calcP: CalculatorForPieceComponent;
    //
    // @ViewChild(CalculatorForWeightComponent)
    // calcW: CalculatorForWeightComponent;

    @ViewChild(CalcCommonComponent)
    commonCalc: CalcCommonComponent;

    @ViewChild(QueryProgressBarComponent)
    qpb: QueryProgressBarComponent;

    successMsg: string;
    errorMsg: string;
    haveToDoText: string;
    info: string;

    private _wares: any;

    constructor(
        private barcodeService: BarcodeService,
        private localService: AcceptanceService,
        private palletService: PalletService,
        private router: Router,
        private route: ActivatedRoute
    ) {}

    ngOnInit() {
        this.clearMsg();

        if (this.localService.palletBarcode !== '') {
          this.haveToDoText = AcceptanceService.scanWaresMsg;
        } else {
          this.haveToDoText = AcceptanceService.scanPalletMsg;
        }
        this.info = '';
        this._wares = {};
    }

    private handleError(msg: string): void {
        this.errorMsg = msg;
        this.qpb.hideBar();
    }

    private clearMsg(): void {
        this.errorMsg = '';
        this.successMsg = '';
    }

    handleBarcode(event: any): void {
        this.clearMsg();
        this.qpb.showBar();

        this.barcodeService
            .identifyBarcode(event.value)
            .subscribe(
                (res: any) => {
                    if (res.error === false) {
                        this.handleBarcodeType(res);
                    } else {
                        this.checkIsNewPallet(res);
                    }
                },
                (err: any) => this.handleError(err)
            );
    }

    onScan(value) {
      this.handleBarcode({value})
    }

    private handleBarcodeType(response: any): void {
        const typeB: string = response.barcodetype;

        if (typeB === NewBarcodeTypes.wares) {
            if (this.haveToDoText === AcceptanceService.scanWaresMsg) {
                this._wares = response.data;
                // if (response.data.weightbarcode === true) {
                //     this.calcW.showWindow(response.data.name);
                // } else {
                //     this.calcP.showWindow(response.data.name);
                // }
                this.commonCalc.showModal(response['data'], 0, true);
            } else {
                this.errorMsg = 'Отсканируйте сначала ШК паллеты';
            }
            this.qpb.hideBar();
        } else if (typeB === NewBarcodeTypes.pallet) {
            this.errorMsg = 'Данный паллет уже существует';
            this.qpb.hideBar();
        } else if (typeB === NewBarcodeTypes.site) {
            if (this.haveToDoText === AcceptanceService.scanWaresMsg) {
                this.handleEndOfTask(response);
            } else {
                this.errorMsg = 'Неверный тип штрихкода. Сначала отсканируйте ШК паллеты и переместите на нее товар';
                this.qpb.hideBar();
            }
        } else {
            this.checkIsNewPallet(response);
        }
    }

    private checkIsNewPallet(data: any): void {
        const barcode: string = data.barcode;

        if (/^PFREE\d{1,10}$/.test(barcode)) {
            this.localService.palletBarcode = barcode;
            this.haveToDoText = AcceptanceService.scanWaresMsg;
        } else {
            this.errorMsg = 'Неверный тип штрихкода';
        }
        this.qpb.hideBar();
    }

    private handleEndOfTask(data: any): void {
        this.sendWaresToPallet(data);
    }

    private sendWaresToPallet(data: any): void {
        this.palletService
            .moveFromOutsideToPallet(
                this.localService.palletBarcode,
                data.barcode,
                this.localService.waresSet )
            .subscribe(
                (res: any) => {
                    if (res.error === false) {
                        this.localService.clean();
                        this.router.navigate(['menu'], {relativeTo: this.route.root});
                    } else {
                        this.errorMsg = res.mes;
                        this.qpb.hideBar();
                    }
                },
                (err: any) => this.handleError(err)
            );
    }

    goToListComponent(): void {
      this.router.navigate(['list'], {relativeTo: this.route.parent});
    }

    handleCalcInput(event: any): void {
        if (event.value > 0) {
            const date: Date = new Date();
            date.setFullYear(date.getFullYear() - 1);
            date.setHours(0, 0, 0, 0);

            const amount: number = isNaN(event.value) ? 0 : event.value;

            if (amount === 0) {
            this.errorMsg = 'Вы не указали количество товара';
            } else {
            const wares: any = {
                wcode: this._wares.code,
                quantity: amount,
                createDate: date,
                name: this._wares.name
            };

            this.localService.addToWaresSet(wares);

            this.successMsg = 'Позиция ' + this._wares.name +
                ' успешно добавлена в список товара на приемку в количестве ' + amount;

            if (this._wares.weightbarcode) {
                this.successMsg += ' кг.';
            } else {
                this.successMsg += ' шт.';
            }
            }
        }
    }
}
