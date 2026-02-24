import { Component, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { PickingService } from '../../services/picking.service';
import { PickingProblemModalComponent } from '../modal/picking-problems.component';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { NewBarcodeTypes } from '../../../../models/barcode-types.model';
import { CalculatorForPieceComponent } from '../../../shared/components/calculator/modal/for-piece/calculator.component';
import { CalculatorForWeightComponent } from '../../../shared/components/calculator/modal/for-weight/calculator.component';
import { PalletService } from '../../../shared/services/pallet.service';
import { NotEnoughComponent } from '../modal/not-enough/not-enough.component';

@Component({
    templateUrl: './picking.component.html'
})
export class PickingGoodsPickingComponent {

    @ViewChild(PickingProblemModalComponent)
    pickingProblem: PickingProblemModalComponent;

    @ViewChild(NotEnoughComponent)
    notEnough: NotEnoughComponent;

    @ViewChild(CalculatorForPieceComponent)
    calcPiece: CalculatorForPieceComponent;

    @ViewChild(CalculatorForWeightComponent)
    calcWeight: CalculatorForWeightComponent;

    private pickedQuantity: number;
    goal: any;

    btnText: string;
    header: string;
    errorMsg: string;
    units: string;
    selectedAmount: number;

    showBarcodePA: string;

    _completeTask: boolean;
    btnCmplText: string;

    constructor (
        private pickingService: PickingService,
        private barcodeService: BarcodeService,
        private router: Router,
        private route: ActivatedRoute,
        private palletService: PalletService
    ) {
        this._completeTask = false;
        this.btnCmplText = 'Завершить задание отборки';
        this.pickedQuantity = 0;
        this.btnText = 'Позиция отсутствует';
        this.header = 'Отберите следующую позицию';
        this.selectedAmount = 0;

        if (this.pickingService.activeMap === null) {
            this._completeTask = true;
            this.goal = {
                name: '',
                order: ''
            };
            this.units = '';
        } else {
            this.goal = this.pickingService.activeMap;
        }

        this.showBarcodePA = this.pickingService.barcodePA.toString();

        if (this.goal.waresIsWeight === true) {
            this.units = 'кг.';
        } else {
            this.units = 'шт.';
        }
    }

    private solveProblem(): void {
        this.pickingProblem.open(this.goal);
    }

    handleMissingWares(event: any): void {
        this.moveToTrash(this.goal.order);
        this.nextGoal();
        this.router.navigate(['create-route'], {relativeTo: this.route.parent});
    }

    handleNotEnoughQuantity(event: any): void {
        this.moveToTrash(this.goal.order - event.quantity);
        this.moveWares(event.quantity);
        this.nextGoal();
        this.router.navigate(['create-route'], {relativeTo: this.route.parent});
    }

    private handleWaresBarcode(event: any): void {
        this.errorMsg = '';

        this.barcodeService
            .identifyBarcode(event.value)
            .subscribe(
                (res: any) => {
                    if (res.error === false) {
                        this.handleBarcode(res);
                    } else {
                        this.errorMsg = res.mes;
                    }
                },
                (err: any) => this.errorMsg = err
            );
    }

    onScan(value) {
      this.handleWaresBarcode({value})
    }

    private handleBarcode(data: any): void {
        if (data.barcodetype === NewBarcodeTypes.wares) {
            if (data.data.code === this.goal.code) {
                if (data.waresIsWeight) {
                    this.calcWeight.showWindow(data.name, this.goal.order);
                } else {
                    this.calcPiece.showWindow(data.name, this.goal.order);
                }
            } else {
                this.errorMsg = 'Отсканирован неверный товар';
            }
        } else {
            this.errorMsg = 'Отсканирован не верный тип штрихкода';
        }
    }

    private handleWaresMove(res: any): any {
        if (res.error === false) {
            this.nextGoal();
        } else {
            this.errorMsg = res.mes;
        }
    }

    private nextGoal(): void {
        const prevGoal: any = this.goal;

        this.pickingService.incrementMap();

        if (this.pickingService.activeMap === null) {
            this._completeTask = true;
            return;
        } else {
            this.goal = this.pickingService.activeMap;
        }

        if (prevGoal.siteBarcode === this.goal.siteBarcode){
            if (prevGoal.palletBarcode !== this.goal.palletBarcode) {
                this.router.navigate(['pallet'], {relativeTo: this.route.parent});
            }
        } else {
            this.router.navigate(['map'], {relativeTo: this.route.parent});
        }
    }

    getAmount(event: any): void {
        this.errorMsg = '';

        if (event.value === this.goal.order) {
            this.moveWares(event.value);
        } else if (event.value > this.goal.order && this.goal.waresIsWeight === false) {
            this.errorMsg = 'Отобрано товара больше, чем нужно';
        } else if ((event.value - this.goal.order) > 1 && this.goal.waresIsWeight) {
            this.errorMsg = 'Отобрано товара больше, чем нужно';
        } else {
            this.notEnough.open(this.goal, event.value);
        }
    }

    private moveToTrash(amount: number): void {
        const wares: any = {
            WCODE: this.goal.code,
            WNAME: this.goal.name,
            bestberodedate: '',
            customAmount: amount,
            scannedBarcode: '',
            selectedPallet: this.pickingService.virtualPallet.barcode
        };

        this.palletService
            .fromPalletToPallet(
                wares,
                this.goal.palletBarcode,
                wares.selectedPallet,
                amount )
            .subscribe(
                (res: any) => {
                    if (res[0].error === true) {
                        this.errorMsg = res.mes;
                    }
                },
                (err: any) => this.errorMsg = err
            );
    }

    private moveWares(quantity: number): void {
        const wares: any = {
            WCODE: this.goal.code,
            WNAME: this.goal.name,
            bestberodedate: '',
            customAmount: quantity,
            scannedBarcode: '',
            selectedPallet: this.pickingService.barcodePA
        };

        this.palletService
            .fromPalletToPallet(
                wares,
                this.goal.palletBarcode,
                wares.selectedPallet,
                quantity )
            .subscribe(
                (res: any) => {
                    if (res[0].error === false) {
                        this.correctOrder(wares, quantity);
                    } else {
                        this.errorMsg = res.mes;
                    }
                },
                (err: any) => this.errorMsg = err
            );
    }

    /**
     * Запрос делает движение в документе заказа в 1С
     * @param quantity - количество позиции в движении
     */
    private correctOrder(wares: any, quantity: number): void {
        this.pickingService
            .move(
                wares.WCODE,
                quantity )
            .subscribe(
                (res: any) => {
                    if (res.error === false) {
                        this.handleWaresMove(res);
                    } else {
                        this.errorMsg = res.mes;
                    }
                },
                (err: any) => this.errorMsg = err
            );
    }

    private completeTask(): void {
        this.pickingService
            .close()
            .subscribe(
                (res: any) => {
                    if (res.error === false) {
                        this.router.navigate(['menu'], {relativeTo: this.route.root});
                    } else {
                        this.errorMsg = res.mes;
                    }
                },
                (err: any) => this.errorMsg = err
            );
    }

    createPalletBtn(): void {
        this.pickingService
            .createPallet()
            .subscribe(
                (res: any) => {
                    if (res.error === false) {
                        this.pickingService.codePA = res.palletCode;
                        this.pickingService.barcodePA = res.palletBarcode;
                        this.showBarcodePA = this.pickingService.barcodePA.toString();
                    } else {
                        this.errorMsg = res.mes;
                    }
                },
                (err: any) => this.errorMsg = err
            );
    }
}
