import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { TaskService } from '../../../shared/services/task.service';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { InventoryLocalService } from '../../services/inventory.service';
// import { CalculatorForInventory } from '../modal/calculator/calculator.component';
// import { CalculatorWeightForInventory } from '../modal/calculator-weight/calculator-weight.component';
import { NewBarcodeTypes } from '../../../../models/barcode-types.model';
import { WaresService } from '../../../shared/services/wares.service';
import { AreYouSureComponent } from '../../../shared/components/are-you-sure/are-you-sure.component';
import { QueryProgressBarComponent } from '../../../shared/components/query-progress-bar/query-progress-bar.component';
import {CalcCommonComponent} from '../../../shared/components/calculator/calc-common/calc-common.component';

@Component({
    selector: 'inventory-scanner',
    templateUrl: './scanner.component.html'
})
/**
 * Класс обеспечивает компонент методами сканирования и ввода
 * информации по товарам в модальных окнах (весовой и штучный).
 */
export class InventoryScannerComponent implements OnInit {

    @ViewChild(CalcCommonComponent)
    commonCalc: CalcCommonComponent;

    @ViewChild(AreYouSureComponent)
    areYouSureComponent: AreYouSureComponent;

    @ViewChild(QueryProgressBarComponent)
    qpb: QueryProgressBarComponent;

    _errorMsg: string;
    _successMsg: string;
    _scanMsg: string;
    private _scanMsgList: any;
    private _btnCompleteTask: string;
    _scanMode: boolean;
    private _ngClasses: any;
    _activeClass: any;
    _scanModeText: string;
    _scanSiteIsNeeded: boolean;
    _wares: any;
    // _mp: any;
    private _waresSet: any;
     _waresScanQ: any = false;
    _waresSetQ: number;
     _waresSaveQ: any = false;
     _oneNum: number;
     _twoNum: number;
     private _waresSendQ: number;

    constructor(
        public _taskService: TaskService,
        private _router: Router,
        private _barcodeService: BarcodeService,
        private _localService: InventoryLocalService,
        private _waresService: WaresService,
        private _route: ActivatedRoute
    ) {}

    private handleError(msg: string): void {
        this._errorMsg = msg;
        this.qpb.hideBar();
    }

    public ngOnInit(): void {
        this._errorMsg = '';
        this._successMsg = '';
        this._scanMsgList = {
            barcodeWares: 'Отсканируйте ШК товара',
            barcodeMp: 'Отсканируйте ШК местоположения'
        };
        this._btnCompleteTask = 'Завершить';
        this._scanSiteIsNeeded = true;
        this._wares = {
          name: ''
        };

        this.getMp();

        this._ngClasses = {
            on: 'btn-primary disabled',
            off: 'btn-default'
        };
        this._activeClass = {
            left: this._ngClasses.on,
            right: this._ngClasses.off
        };
        this._scanModeText = 'Поточный режим: ';
        this._scanMode = this._localService.scanMode;

        if (this._scanMode) {
            this.switchOn();
        } else {
            this.switchOff();
        }

        this.fillWaresList();
    }

    private fillWaresList(): void {
        this.qpb.showBar();

        this._waresService
            .getList(this._taskService.taskid)
            .subscribe(
                (res: any) => this.handleGetListAnswer(res),
                (err: any) => this.handleError(err)
            );
    }

    private handleGetListAnswer(ans: Object): void {
        if (ans['error'] === false) {
            this._waresSet = {};
            for (let i = 0; i < ans['data'].length; i++) {
                this._waresSet[ans['data'][i].waresid] = ans['data'][i].quantity;
            }
        } else {
            this._errorMsg = ans['mes'];
        }
        this.qpb.hideBar();
    }

    changeOn(event: any): void {
        this.clearMsg();
        this.qpb.showBar();

        this._barcodeService
            .identifyBarcode(event.value)
            .subscribe(
                (res: any) => this.handleResponseFromServer(res),
                (err: any) => this.handleError(err)
            );
    }

    onScan(value) {
      this.changeOn({value})
    }

    private getWaresQ(waresid: number): number {
        return this._waresSet[waresid] ? this._waresSet[waresid] : 0;
    };

    private setWaresQ(waresid: number, q: number): void {
        this._waresSet[waresid] = q;
    };

    private afterSave(waresid: number, q: number): void {
        this._waresSaveQ = q;
        this._waresSetQ = q;
        this._waresScanQ = false;
        this.setWaresQ(waresid, q);
        this.qpb.hideBar();
    };

    formatQ(q: any): any {
        if (q === '?????') {
            return q;
        }

        const precision: number = this._waresService.wares.weightbarcode ? 3 : 0;
        let expr: string = ('' + q).replace(' ', '').replace('&nbsp;', '');
        if (!expr) {
            expr = '0';
        }
        if (precision === 0) {
            return parseInt(expr, 10);
        } else if (precision) {
            const number: string = parseFloat(expr).toFixed(precision);

            if (/^-0((\.|\,)(0+))?$/.test(number)) {
                return number.substring(1);
            } else {
                return number;
            }
        } else {
            return parseFloat(expr);
        }
    }

    /**
     * Метод обрабатывает значения, введенные с калькулятора.
     */
    changeOnCalc(event: any): void {
        if (event.value > 0) {
            this.clearMsg();
            this.qpb.showBar();

            this._waresSetQ = this.getWaresQ(this._waresService.wares.code);
            this._waresSaveQ = '?????';
            this._waresSendQ = parseFloat(event.value);

            this._waresService
                .addInTable(
                    this._taskService.taskid,
                    this._waresService.wares.code,
                    event.value)
                .subscribe(
                    (res: any) => {
                        if (res.error === false) {
                            this._successMsg = 'Позиция успешно добавлена';
                            this.afterSave(this._waresService.wares.code, this._waresSendQ);
                        } else {
                            this.afterSave(this._waresService.wares.code, this._waresSetQ);
                            this._errorMsg = res.mes;
                        }
                    },
                    (err: any) => {
                        this.afterSave(this._waresService.wares.code, this._waresSetQ);
                        this._errorMsg = err;
                    }
                );
        }
    }

    public clearMsg(): void {
        this._errorMsg = '';
        this._successMsg = '';
    }

    private handleResponseFromServer(response: any): void {
        if (response.error === false) {
            // if (response.barcodetype === NewBarcodeTypes.site) {
            //     this.setMp(response);
            //     this._taskService.site = response.site;
            // } else
            if (response.barcodetype === NewBarcodeTypes.wares) {
                if (Object.keys(this._taskService.site).length !== 0) {
                    this._localService.wares = response;
                    this._waresService.wares = response.data;
                    this._waresService.barcode = response.barcode;
                    this._wares = this._waresService.wares;
                    if (this._scanMode === true) {
                      this._oneNum = parseFloat(response.data.unit.ratio);
                      this._twoNum = parseFloat(response.data.quantity);
                      this._waresScanQ =  this._oneNum * this._twoNum;
                        this._waresSetQ = this.getWaresQ(this._waresService.wares.code);
                        this._waresSaveQ = '?????';
                        this._waresSendQ = this._waresScanQ + this._waresSetQ;
                        this._waresService.addInTable(
                            this._taskService.taskid,
                            this._waresService.wares.code,
                            this._waresSendQ)
                            .subscribe(
                                (res: any) => {
                                    if (res.error === false) {
                                        this._successMsg = 'Товар был успешно добавлен';
                                        this.afterSave(this._waresService.wares.code, this._waresSendQ);
                                    } else {
                                        this._errorMsg = res.mes;
                                        this.afterSave(this._waresService.wares.code, this._waresSetQ);
                                    }
                                },
                                (err: any) => {
                                    this._errorMsg = err;
                                    this.afterSave(this._waresService.wares.code, this._waresSetQ);
                                }
                            );
                    } else {
                        this.qpb.hideBar();
                        // вызов калькулятора для не поточного сканирования
                        this.invokeCalculator(response.data.weightbarcode);
                    }
                } else {
                    this._errorMsg = 'Сначала отсканируйте местоположение';
                    this.qpb.hideBar();
                }
            } else {
                this._errorMsg = 'Неверный тип штрихкода';
                this.qpb.hideBar();
            }
        } else {
            this._errorMsg = response.mes;
            this.qpb.hideBar();
        }
    }

    /**
     * Определение типа товара - весовой или штучный - и вызов
     * соответствующего модального окна.
     */
    private invokeCalculator(isWeight: boolean): void {
        this._waresSetQ = this.getWaresQ(this._waresService.wares.code);
        this._waresSaveQ = false;
        this._waresScanQ = false;

        this.commonCalc.showModal(this._waresService.wares, this._waresSetQ);
    }

    private setMp(mp: any): void {
        this._taskService
            .setMp(mp.barcode, this._taskService.taskid)
            .subscribe(
                (res: any) => this.handleSetMpAnswer(res),
                (err: any) => this.handleError(err)
            );
    }

    private handleSetMpAnswer(ans: Object): void {
        this._errorMsg = '';

        if (ans['error'] === false) {
            this._scanSiteIsNeeded = false;
            this._scanMsg = this._scanMsgList.barcodeWares;
        } else {
            this._errorMsg = ans['mes'];
        }

        this.getMp();
    }

    private getMp(): void {
        this._taskService
            .getMp(this._taskService.taskid)
            .subscribe(
                (res: any) => this.handleGetMpAnswer(res),
                (err: any) => this.handleError(err)
            );
    }

    private handleGetMpAnswer(ans: Object): void {
        if (ans['error'] === false) {
            if (Object.keys(ans['site']).length !== 0) {
                this._taskService.site = ans['site'];
                this._scanSiteIsNeeded = false;
                this._scanMsg = this._scanMsgList.barcodeWares;
                // this._mp = this._taskService.site;
            }
        } else {
            this.handleError(ans['mes']);
        }
    }

    goToList(): void {
        this._router.navigate(['list'], {relativeTo: this._route.parent});
    }

    private completeTask(): void {
        this.qpb.showBar();

        this._taskService
            .completeTask(this._taskService.taskid)
            .subscribe(
                (res: any) => {
                    this._errorMsg = '';
                    if (res.error === false) {
                        this._router.navigate(['menu'], {relativeTo: this._route.root});
                    } else {
                        this._errorMsg = res.mes;
                        this.qpb.hideBar();
                    }
                },
                (err: any) => this.handleError(err)
            );
    }

    private tryToCompleteTask(): void {
      this.areYouSureComponent.open();
    }

    changeOnAreYouSure(event: any): void {
      if (event.value === true) {
        this.completeTask();
      }
    }

    switchOn(): void {
        this._localService.scanMode = true;
        this._scanMode = this._localService.scanMode;
        this._activeClass.left = this._ngClasses.on;
        this._activeClass.right = this._ngClasses.off;
    }

    switchOff(): void {
        this._localService.scanMode = false;
        this._scanMode = this._localService.scanMode;
        this._activeClass.left = this._ngClasses.off;
        this._activeClass.right = this._ngClasses.on;
    }
}
