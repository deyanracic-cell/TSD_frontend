import { Component, OnInit } from '@angular/core';
import { SoftChequePrintService } from '../../services/soft-cheque-print.service';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';
import { ComponentHandlers } from '../../../../helpers/handlers';
import { finalize, map, switchMap } from 'rxjs/operators';
import { hmsResponseHandler } from '../../../../helpers/hmsHandler';
import { NewBarcodeTypes } from '../../../../models/barcode-types.model';
import { BuyerInfoService } from '../../../shared/services/buyer-info.service';
import { SoftChequePrintWareModel } from '../../models/soft-cheque-print.models';

@ComponentHandlers()
@Component({
  selector: 'app-soft-cheque-print',
  templateUrl: './soft-cheque-print.component.html',
  styleUrls: ['./soft-cheque-print.component.css']
})
export class SoftChequePrintComponent implements OnInit {

  private _printer: string = null;
  get printer() {
    return this._printer;
  }
  set printer(value) {
    this._printer = value;
    this.wares = [];
  }
  wares: SoftChequePrintWareModel[] = [];
  private handleMessage: MessageHandler;
  get sum() {
    return this.wares.reduce((acc, ware) => acc + ware.price * ware.quantity, 0);
  }

  constructor(
    private service: SoftChequePrintService,
    private barcode: BarcodeService,
    private buyerInfo: BuyerInfoService,
    private rbs: RequestBlockScreenService,
  ) { }

  ngOnInit() {
  }

  handleFind(event) {
    if (event['value']) {
      if (this.printer) {
        this.rbs.setDownloadScreen();
        this.barcode.identifyBarcode(event['value'])
          .pipe(
            map(hmsResponseHandler),
            switchMap(barcodeInfo => {
              if (barcodeInfo['barcodetype'] !== NewBarcodeTypes.wares) {
                throw new Error('Неверный тип ШК. Отсканируйте товар');
              }
              return this.buyerInfo.getBuyerInfo(event['value'])
                .pipe(
                  map(info => {
                    if (!info['data'] || !info['data'][0]) {
                      throw new Error('Не удалось определить цену товара');
                    }
                    const ware = info['data'][0];
                    const data = barcodeInfo['data'];
                    return new SoftChequePrintWareModel({
                      code: data['code'],
                      name: data['name'],
                      barcode: event['value'].toUpperCase(),
                      quantity: data['quantity'],
                      price: ware['price'],
                    });
                  }),
                );
            }),
            finalize(() => this.rbs.finalScreen()),
          ).subscribe(
            (ware: SoftChequePrintWareModel) => {
              const scanned = this.wares.find(w => w.code === ware.code);
              if (!scanned) {
                this.wares.push(ware);
              } else {
                scanned.quantity += ware.quantity;
              }
            },
          err => this.handleMessage(err.message || err),
        );
      } else {
        this.rbs.setDownloadScreen();
        this.service.checkPrinter(event['value'])
          .pipe(finalize(() => this.rbs.finalScreen()))
          .subscribe(
            () => this.setPrinter(event['value']),
            err => this.handleMessage('Принтер недоступен'),
          );
      }
    }
  }

  onScan(value) {
    this.handleFind({value});
  }

  setPrinter(printer: string = null) {
    this.printer = printer;
  }

  changeQuantity(index: number, value: number) {
    const ware = this.wares[index];
    ware.quantity = value;
    if (ware.quantity <= 0) {
      this.removeWare(index);
    }
  }

  removeWare(index: number) {
    this.wares.splice(index, 1);
  }

  removeWares(): void {
    this.wares = [];
  }

  print(): void {
    this.rbs.setDownloadScreen();
    this.service.createAndPrintCheque(this.wares, this.printer)
      .pipe(finalize(() => this.rbs.finalScreen()))
      .subscribe(
        () => this.removeWares(),
        err => this.handleMessage(err.message || err),
      );
  }
}
