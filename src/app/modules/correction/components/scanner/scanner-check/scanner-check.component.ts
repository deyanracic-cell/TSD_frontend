import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { AreYouSureComponent } from '../../../../shared/components/are-you-sure/are-you-sure.component';
import { TaskService } from '../../../../shared/services/task.service';
import { BarcodeService } from '../../../../shared/services/barcode.service';
import { DefaultService } from '../../../../shared/services/default.service';
import { WaresService } from '../../../../shared/services/wares.service';
import { NewBarcodeTypes } from '../../../../../models/barcode-types.model';
import { NewTaskTypes } from '../../../../../models/task-types.model';

@Component({
    selector: 'default-scanner-check',
    templateUrl: './scanner-check.component.html'
})
/**
 * Класс обеспечивает компонент методами сканирования и ввода
 * информации по товарам в модальных окнах (весовой и штучный).
 */
export class DefaultScannerCheckComponent implements OnInit {

    @ViewChild(AreYouSureComponent)
    areYouSureComponent: AreYouSureComponent;

    _errorMsg: string;
    _successMsg: string;
    _scanMsg: string;
    private _scanMsgList: any;
    private _btnCompleteTask: string;
    private _scanMode: boolean;
    private _ngClasses: any;
    private _activeClass: any;
    private _scanModeText: string;
    private _scanSiteIsNeeded: boolean;
    _wares: any;
    // _mp: any;
    private _waresSet: any;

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

        this._waresService
            .getList(this._taskService.taskid)
            .subscribe(
                (res:any) => {
                    if (res.error === false) {
                        this._waresSet = {};
                        for (let i = 0; i < res.data.length; i++) {
                            this._waresSet[res.data[i].waresid] = res.data[i].quantity;
                        }
                    } else {
                        this._errorMsg = res.mes;
                    }
                },
                (err:any) => this._errorMsg = err
            );
    }

    constructor(
        public _taskService: TaskService,
        private _router: Router,
        private _barcodeService: BarcodeService,
        private _localService: DefaultService,
        private _waresService: WaresService,
        private _route: ActivatedRoute
    ) {}

    public changeOn(event: any): void {
        this.clearMsg();

        this._barcodeService
            .identifyBarcode(event.value)
            .subscribe(
                (res: any) => this.handleResponseFromServer(res),
                (err: any) => this._errorMsg = err
            );
    }

    onScan(value) {
      this.changeOn({value})
    }

    /**
     * Метод обрабатывает значения, введенные с калькулятора.
     */
    private changeOnCalc(event: any): void {
        this.clearMsg();

        this._waresService
            .addInTable(
                this._taskService.taskid,
                this._waresService.wares.code,
                event.value,
                true )
            .subscribe(
                (res: any) => {
                    if (res.error === false) {
                        this._successMsg = 'Позиция успешно добавлена';
                    } else {
                        this._errorMsg = res.mes;
                    }
                },
                (err: any) => this._errorMsg = err
            );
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
            //     // this._mp = this._taskService.site;
            // } else
            if (response.barcodetype === NewBarcodeTypes.wares) {
                if (Object.keys(this._taskService.site).length !== 0) {
                    this._localService.wares = response;
                    this._waresService.wares = response.data;
                    this._waresService.barcode = response.barcode;
                    this._wares = this._waresService.wares;

                    let noPrice = false;
                    if (this._localService.tasktype === NewTaskTypes.promoCheck) {
                        noPrice = true;
                    }

                    this._waresService
                        .addInTable(
                            this._taskService.taskid,
                            this._waresService.wares.code,
                            1,
                            noPrice )
                        .subscribe(
                            (res: any) => {
                                if (res.error === false) {
                                    this._successMsg = 'Позиция была успешно добавлена';
                                } else {
                                    this._errorMsg = res.mes;
                                }
                            },
                            (err: any) => {
                                this._errorMsg = err;
                            }
                        );
                } else {
                    this._errorMsg = 'Сначала отсканируйте местоположение';
                }
            } else {
                this._errorMsg = 'Неверный тип штрихкода';
            }
        } else {
            this._errorMsg = response.mes;
        }
    }

    private setMp(mp: any): void {
        this._taskService
            .setMp(mp.barcode, this._taskService.taskid)
            .subscribe(
                (res: any) => {
                    this._errorMsg = '';
                    if (res.error == false) {
                        this._scanSiteIsNeeded = false;
                        this._scanMsg = this._scanMsgList.barcodeWares;
                    } else {
                        this._errorMsg = res.mes;
                    }
                    this.getMp();
                },
                (err: any) => {
                    this._errorMsg = err;
                }
            );
    }

    private getMp(): void {
        this._taskService
            .getMp(this._taskService.taskid)
            .subscribe(
                (res: any) => {
                    if (res.error == false) {
                        if (Object.keys(res.site).length != 0) {
                            this._taskService.site = res.site;
                            this._scanSiteIsNeeded = false;
                            this._scanMsg = this._scanMsgList.barcodeWares;
                            // this._mp = this._taskService.site;
                        }
                    }
                    else {
                        this._errorMsg = res.mes;
                    }
                },
                (err: any) => {
                    this._errorMsg = err;
                }
            );
    }

    goToList(): void {
        this._router.navigate(['/default/list']);
    }

    private completeTask(): void {
        this._taskService
            .completeTask(this._taskService.taskid)
            .subscribe(
                (res: any) => {
                    this._errorMsg = '';
                    if (res.error == false) {
                        this._router.navigate(['menu'], {relativeTo: this._route.root});
                    }
                    else {
                        this._errorMsg = res.mes;
                    }
                },
                (err: any) => {
                    this._errorMsg = err;
                }
            );
    }

    private tryToCompleteTask(): void {
        this.areYouSureComponent.open();
    }

    public changeOnAreYouSure(event: any): void {
        if (event.value === true) {
            this.completeTask();
        }
    }

    private switchOn(): void {
        this._localService.scanMode = true;
        this._scanMode = this._localService.scanMode;
        this._activeClass.left = this._ngClasses.on;
        this._activeClass.right = this._ngClasses.off;
    }

    private switchOff(): void {
        this._localService.scanMode = false;
        this._scanMode = this._localService.scanMode;
        this._activeClass.left = this._ngClasses.off;
        this._activeClass.right = this._ngClasses.on;
    }
}
