import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { PriceControlLocalService } from '../../services/price-control.service';
import { NewBarcodeTypes } from '../../../../models/barcode-types.model';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { TaskService } from '../../../shared/services/task.service';
import { WaresService } from '../../../shared/services/wares.service';
import { CalculatorModalComponent } from '../../../shared/components/calculator/modal/calculator.component';
import { QueryProgressBarComponent } from '../../../shared/components/query-progress-bar/query-progress-bar.component';
import {
  RequestBlockScreenComponent
} from "../../../shared/components/request-block-screen/request-block-screen.component";

@Component({
  selector: 'price-control-scanner',
  templateUrl: './scanner.component.html'
})
export class PriceControlScannerComponent implements OnInit {

  @ViewChild(CalculatorModalComponent)
  modalInput: CalculatorModalComponent;

  @ViewChild(QueryProgressBarComponent)
  qpb: QueryProgressBarComponent;

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  _errorMsg: string;
  _header: string;
  _textBtn: string;
  _mp: any;

  constructor(
    private _router: Router,
    private route: ActivatedRoute,
    private _localService: PriceControlLocalService,
    private _barcodeService: BarcodeService,
    private _taskService: TaskService,
    private _waresService: WaresService,
  ) {}

  private handleError(msg: string): void {
    this._errorMsg = msg;
    this.qpb.hideBar();
  }

  public ngOnInit(): void {
    if (this._taskService.taskid === 0) {
      this._router.navigate(['price-control'], {relativeTo: this.route.root});
    }

    this._errorMsg = '';
    this._header = 'Отсканируйте ШК товара';
    this._textBtn = 'Нет товара';
    this._mp = this._taskService.site || '';
  }

  changeOn(event: any): void {
    this._errorMsg = '';
    this.qpb.showBar();
    let barcodePart = event.value
    if (barcodePart.length >= 16) {
      barcodePart = barcodePart.substring(3, 16);
    }

    this._barcodeService
      .identifyBarcode(barcodePart)
      .subscribe(
        (res: any) => this.handleIdentifyBarcodeAnswer(res),
        (err: any) => this.handleError(err)
      );
  }

  onScan(value) {
    this.changeOn({value})
  }

  private handleIdentifyBarcodeAnswer(ans: Object): void {
    if (ans['error'] === false) {
      this._localService.getBuyerInfo(ans['barcode']).subscribe(
        res => {
          this._waresService.waresBuyerInfo = res.data[0];
          this.handleRequestResult(ans);
        },
        err => this.handleError(err)
      );
    } else {
      this.handleError(ans['mes']);
    }
  }

  private handleRequestResult(result: any): void {
    if (result.barcodetype === NewBarcodeTypes.wares) {
      this._localService.wares = result.data;
      this._waresService.noWares = false;
      this._waresService.barcodeWares = result.barcode;
      this._router.navigate(['price-list'], {relativeTo: this.route.parent});
    } else if (result.barcodetype === NewBarcodeTypes.priceList) {
      this.handleError('Просканируйте ШК товара, а не ШК с ценника товара');
    } else {
      this.handleError('Неверный тип штрихкода!');
    }
  }

  waresWasNotFound(): void {
    this._localService.wares = { name: 'Товар отсутствует' };
    this._waresService.noWares = true;
    this._waresService.barcodeWares = 0;
    this.openModalCalculator();
  }

  moveToListComponent(): void {
    this._router.navigate(['list'], {relativeTo: this.route.parent});
  }

  private openModalCalculator(): void {
    this.modalInput.openWindow('Введите локальный или штрих-код товара с ценника');
  }

  getWaresCode(code: any): void {
    this._errorMsg = '';
    this._barcodeService
      .identifyBarcode(code.value)
      .subscribe(
        (res: any) => this.handleIdentifyBarcodeAnswer(res),
        // (res: any) => this.handleGetWaresCodeAnswer(res),
        (err: any) => this.handleError(err)
      );
  }

  // private handleGetWaresCodeAnswer(ans: Object): void {
  //     if (ans['error'] === false) {
  //         if (ans['barcodetype'] === NewBarcodeTypes.wares) {
  //             this._localService.wares = ans['data'];
  //             this._router.navigate(['price-list'], {relativeTo: this.route.parent});
  //         } else {
  //             this.handleError('Введенный код не является кодом товара');
  //         }
  //     } else {
  //         this.handleError(ans['mes']);
  //     }
  // }
}
