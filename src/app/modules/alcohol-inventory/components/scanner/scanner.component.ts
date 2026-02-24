import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { BtnClassList } from './btn-class-list.model';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { AlcoholInventoryLocalService } from '../../services/local.service';
import { NewBarcodeTypes } from '../../../../models/barcode-types.model';
import { AlertClassListModel } from './alert-class-list.model';
import { NewAlcoholInventoryService } from '../../services/alcohol-inventory.service';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';

@Component({
    templateUrl: './scanner.component.html',
    providers: [
        NewAlcoholInventoryService
    ]
})
export class AlcoholInventoryScannerComponent implements OnInit {
    _msg:           string;
    _errorMsg:      string;
    _successMsg:    string;
    _serverMsg:     string;
    private _currentAlertClass: string;
    _currentWares:    any;
    public  _currentBtnClass: any;
    private _msgList:         any;
    _tasknumber:    string;

    @ViewChild(RequestBlockScreenComponent)
    rbs: RequestBlockScreenComponent;

    public ngOnInit(): void {
        this._msgList = {
            wares: 'Отсканируйте ШК товара',
            excise: 'Сканирование акцизных марок активно'
        };
        this.setMsg();
        this._serverMsg = '';
        this._currentAlertClass = AlertClassListModel.default;
        this._currentWares = this._localService.currentWares;
        this._currentBtnClass = BtnClassList.default;
        this._tasknumber = this._localService.tasknumber;
    }

    constructor(
        private _router: Router,
        private _barcodeService: BarcodeService,
        private _localService: AlcoholInventoryLocalService,
        private _alcInvService: NewAlcoholInventoryService,
        private route: ActivatedRoute
    ) {}

    /**
     * Очистка алертов на экране приложения.
     */
    private clearAlerts(): void {
        this._errorMsg = '';
        this._successMsg = '';
        this._serverMsg = '';
    }

    /**
     * Метод устанавливает значение алертов и шапки-заголовка.
     */
    private setMsg(): void {
        this.clearAlerts();
        if (this._localService.currentWares.code === '') {
            this._msg = this._msgList.wares;
        } else {
            this._msg = this._msgList.excise;
        }
    }

    /**
     * Метод-стартер
     * @param event
     */
    changeOn(event: any): void {
        this.clearAlerts();
        this._currentBtnClass = BtnClassList.default;
        this.defineBarcode(event.value);
    }

    onScan(value) {
      this.changeOn({value})
    }

    /**
     * Определение типа штрихкода.
     * @param barcode - штрихкод
     */
    private defineBarcode(barcode: string): void {
        this.rbs.setDownloadScreen();
        this._barcodeService
            .identifyBarcode(barcode)
            .subscribe(
                (res: any) => {
                    this.rbs.finalScreen();
                    if (res.error === false) {
                      this.handleBarcode(res);
                    } else {
                      this._errorMsg = res.mes;
                    }
                },
                (err: any) => this._errorMsg = err
            );
    }

    /**
     * Обработка штрихкода товара.
     * @param data - ответ с определением типа штрихкода
     */
    private handleBarcode(data: any): void {
      switch (data['barcodetype']) {
        case NewBarcodeTypes.mark:
        case NewBarcodeTypes.mark_2018:
          if (this._localService.currentWares.code !== '') {
            this._localService.mark = data['barcode'];
            this.handleExciseWithOnlyAddMethod(data['barcode']);
            // this.handleExcise(event.value); TODO return when will ready
          } else {
            this._serverMsg = 'Сначала отсканируйте штрихкод товара';
            this._currentAlertClass = AlertClassListModel.danger;
          }
          break;
        case NewBarcodeTypes.wares:
          this._localService.currentWares = data;
          this._localService.barcode = data.barcode;
          this.getMarksOnWaresInfo(data);
          break;
        default:
          this._errorMsg = 'Отсканирован неверный тип штрихкода';
          break;
      }
    }

    /**
     * Метод устанавливает текущую номенклатуру для компонента.
     * @param data - сырая номенклатура
     */
    private getMarksOnWaresInfo(data: any): void {
        this._alcInvService
            .getMarksOnWaresAmount(this._localService.taskid, data.data.code)
            .subscribe(
                (res: any) => {
                    if (res.error === false) {
                        this._localService.markcount = res.markcount;
                        this._localService.name = res.waresname;
                        this._localService.code = res.waresid;
                        this._currentWares = this._localService.currentWares;
                        this._currentBtnClass = BtnClassList.default;
                        this._msg = this._msgList.excise;
                    } else {
                        this._errorMsg = res.mes;
                    }
                },
                (err: any) => this._errorMsg = err
            );
    }

    /**
     * Отправка на сервер акцизной марки.
     * @param excise - акцизная марка (строка 68 символов)
     */
    private handleExcise(excise: string): void {
        if (this._currentWares.code === '') {
            this._errorMsg = '';
        } else {
            this._alcInvService
                .addOrRemoveMark( this._localService.taskid,
                                  this._currentWares.waresid,
                                  excise,
                                  this._currentWares.barcode )
                .subscribe(
                    (res: any) => {
                        if (res.error === false) {
                            this.handleAddOrRemoveAction(res);
                        } else {
                            this._errorMsg = res.mes;
                        }
                    },
                    (err: any) => this._errorMsg = err
                );
        }
    }

    /**
     * Обработка привязки или отвязки акцизной марки от номенклатуры.
     * @param res - ответ от сервера
     */
    private handleAddOrRemoveAction(res: any): void {
        if (res.action === 'del') {
            this._currentBtnClass = BtnClassList.danger;
        } else if (res.action === 'add') {
            this._currentBtnClass = BtnClassList.success;
        }
        this._currentWares.markcount = res.markcount;
    }

    /**
     * Временный метод для отображения повторяющейся марки в обход
     * старого addOrRemoveMark()
     * @param excise
     */
    private handleExciseWithOnlyAddMethod(excise: string): void {
        this.rbs.setDownloadScreen();
        this._alcInvService
            .tryToAddExcise( this._localService.taskid,
                             this._currentWares.code,
                             this._currentWares.barcode,
                             excise )
            .subscribe(
                (res: any) => {
                    this.rbs.finalScreen();
                    if (res.error === false) {
                        this.handleTryToAddExciseAction(res);
                    } else {
                        this._errorMsg = res.mes;
                    }
                },
                (err: any) => this._errorMsg = err
            );
    }

    /**
     * Метод отрисовывает сообщения и управляет стилями кнопки и алертов
     * после обработки сообщения от сервера.
     * @param data - ответ от сервера
     */
    private handleTryToAddExciseAction(data: any): void {
        if (data.isRepeated === true) {
            this._currentBtnClass = BtnClassList.warning;
            this._serverMsg = data.mes;
            this._currentAlertClass = AlertClassListModel.warning;
        } else if (data.isRepeated === false) {
            this._currentBtnClass = BtnClassList.success;
        }
        this._currentWares.markcount = data.markcount;
    }

    changeOnErrorBottle(event: any): void {
        if (event.value === 'pull off') {
        }
    }

    goToListComponent(): void {
        this._router.navigate(['list'], {relativeTo: this.route.parent});
    }
}
