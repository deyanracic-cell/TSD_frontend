import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material';
import { BarcodeService } from 'app/modules/shared/services/barcode.service';
import { RequestBlockScreenService } from 'app/modules/shared/services/request-block-screen.service';
import { SystemMessageService } from 'app/modules/shared/services/system-message.service';
import { Observable } from 'rxjs';
import { finalize, tap } from 'rxjs/operators';
import { MarkedWare } from './scan-marked-ware.models';

@Component({
  selector: 'app-scan-marked-ware',
  templateUrl: './scan-marked-ware.component.html',
  styleUrls: ['./scan-marked-ware.component.css']
})
export class ScanMarkedWareComponent implements OnInit {
  ware: MarkedWare;

  constructor(
    private dialogRef: MatDialogRef<ScanMarkedWareComponent>,
    private barcodeService: BarcodeService,
    private sms: SystemMessageService,
    private rbs: RequestBlockScreenService,
    @Inject(MAT_DIALOG_DATA) data: {ware: MarkedWare, barcode: string}
  ) {
    this.ware = data.ware;
  }

  ngOnInit() {
  }

  onScan(value) {
    this.handleInput({value});
  }

  handleInput(event): void {
    if (!this.isWareBarcode(event.value)) {
      this.sms.systemErrorMessage = 'Просканируйте штрихкод товара.';
      return;
    }

    this.rbs.setDownloadScreen();
    this.identifyBarcode(event.value)
      .pipe(
        tap(res => {
          if (res.barcodetype !== 'WARES') {
            throw new Error('Просканируйте штрихкод товара')
          }
        }),
        tap(res => {
          if (res.data.code !== this.ware.code) {
            throw new Error(`Вы просканировали штрихкод другого товара: ${res.data.code} - ${res.data.name}.`)
          }
        }),
        finalize(() => this.rbs.finalScreen())
      ).subscribe(
        res => this.succesScan(res),
        err => this.sms.systemErrorMessage = err.message || err
      );
  }

  succesScan(res): void {
    this.dialogRef.close({
      barcode: res.barcode,
      quantity: res.data.quantity,
      data: res.data
    });
  }

  close() {
    this.dialogRef.close();
  }

  private identifyBarcode(barcode: string): Observable<any> {
    return this.barcodeService.identifyBarcode(barcode);
  }

  /**
   * Проверяет, является ли переданная строка штрихкодом товара.
   * @param barcode строка которую нужно проверить.
   * @returns возвращает true, если это штрихкод товара.
   */
  private isWareBarcode(barcode: string): boolean {
    const minBarcodeLength = 8;
    return barcode.length >= minBarcodeLength && /^\d+$/.test(barcode);
  }

}
