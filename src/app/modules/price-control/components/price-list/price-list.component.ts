import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { PriceControlLocalService } from '../../services/price-control.service';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { NewBarcodeTypes } from '../../../../models/barcode-types.model';
import { WaresService } from '../../../shared/services/wares.service';
import { TaskService } from '../../../shared/services/task.service';
import { QueryProgressBarComponent } from '../../../shared/components/query-progress-bar/query-progress-bar.component';
import {PrintPriceTagService} from "../../../print-price-tag/services/print-price-tag.service";

@Component({
    selector: 'price-control-list',
    templateUrl: './price-list.component.html'
})

export class PriceControlPriceListComponent implements OnInit {

    @ViewChild(QueryProgressBarComponent)
    qpb: QueryProgressBarComponent;

    _errorMsg: string;
    _header: string;
    _textBtn: string;
    _currentWares: any;
    _mp: string;
    visible: boolean;
    wares: any;

    public ngOnInit(): void {
        this._errorMsg = '';
        this._header = 'Отсканируйте ШК ценника';
        this._textBtn = 'Нет ценника';
        this._currentWares = {
          waresname: this._localService.wares.name
        };
        this._mp = this._taskService.site;
        this.wares = this._waresService.waresBuyerInfo;
    }

    constructor(
        private _router: Router,
        private route: ActivatedRoute,
        private _localService: PriceControlLocalService,
        private _barcodeService: BarcodeService,
        public _waresService: WaresService,
        private _taskService: TaskService,
        public _printPriceTagService: PrintPriceTagService
    ) {}

    private handleError(msg: string): void {
        this._errorMsg = msg;
        this.qpb.hideBar();
    }

    changeOn(event: any): void {
        this._errorMsg = '';
        this.visible = true;
        this.qpb.showBar();

        this._barcodeService
            .identifyBarcode(event.value)
            .subscribe(
                (res: any) => {
                    if (res.error === false) {
                        // this.handleRequestResult(res);
                        this.getBuyerInfo(res);
                    } else {
                        this.handleError(res.mes);
                    }
                },
                (err: any) => this.handleError(err)
            );
    }

    onScan(value) {
      this.changeOn({value})
    }

  private getBuyerInfo(ans) {
    this._localService.getBuyerInfo(ans['barcode']).subscribe(
      res => {
        this.handleRequestResult(ans)
      },
      err => this.handleError(err)
    )
  }

    private handleRequestResult(result: any): void {
        if (result.barcodetype === NewBarcodeTypes.priceList) {
            // По весовому товару мы не всегда можем определить товар, по этому если не нашли товар - будем проверять только цену
            // TODO - когда наладят правильное определение штрих-кодов весового товара, убрать
            if (result.wares !== null && result.wares !== this._localService.wares.code) {
              this.handleError('Ценник  от  другого товара');
              return;
            }
            this._waresService.barcodePrice = result.barcode;
            this._waresService.noPrice = false;
            this._waresService.price = result.price;
            this._waresService.errorPrice = result.price !== this.wares.price
            if (this._waresService.errorPrice) {
              // TODO - Сделать отдельное модальное окно, для уведомлений, которые необходимо показывать пользователя
              this.handleError('Не верный ценник. Снимите.')
              setTimeout(() => (this.requestToServer()), 1000);
              return;
            }
            this.requestToServer();
        } else if (result.barcodetype === NewBarcodeTypes.wares) {
          this.handleError('Просканируйте ШК ценника, а не ШК товара');
        } else {
          this.visible = false;
          this.handleError('Товар ' + this._currentWares.waresname + ' не был добавлен в документ контроля цен');
        }
    }

    pricelistWasNotFound(): void {
        this._waresService.barcodePrice = 0;
        this._waresService.noPrice = true;
        this._waresService.price = 0;
        this._waresService.errorPrice = false;
        this.requestToServer();
    }

    private requestToServer(): void {
      if (this._localService.selectedPrinter && (this._waresService.noPrice || this._waresService.errorPrice)) {
          this.sendTemplates()
              .subscribe(
                  (res) => this.sendTaskToPrintIfFlowModePrinterSelected(),
                  (err: any) => this.handleError(err.msg)
          );
      } else {
          this.addInTable();
      }

    }
    moveToListComponent() {
      this._router.navigate(['list'], {relativeTo: this.route.parent})
    }

    sendTemplates() {
        return this._printPriceTagService.AttachUserTemplates({
              userid: this._localService.getUserId(),
              wares: [
                  {barcode: this._waresService.waresBuyerInfo.barcode, template: "00000000-0000-0000-0000-000000000000", quantity: 1}
                  ]
          })
    }

    sendTaskToPrintIfFlowModePrinterSelected() {
        this._printPriceTagService.createTask(this._localService.getUserId(), this._localService.selectedPrinter)
            .subscribe(
                (res) => this.addInTable(),
                (err: any) => this.handleError(err.msg)
            )
    }

    addInTable() {
        const barcodeWares: number = this._localService.wares.code === this._waresService.barcodeWares ? 0 : this._waresService.barcodeWares;

        this._waresService
          .addInTable(
            this._taskService.taskid,
            this._localService.wares.code,
            this._localService.quantity,
            this._waresService.noPrice,
            this._waresService.noWares,
            this._waresService.barcodePrice,
            barcodeWares,
            this._waresService.price,
            this._waresService.errorPrice)
          .subscribe(
            (res: any) => {
              if (res.error === false) {
                this._router.navigate(['scanner'], {relativeTo: this.route.parent});
              } else {
                this.handleError(res.mes);
              }
            },
            (err: any) => this.handleError(err)
          );

    }
}
