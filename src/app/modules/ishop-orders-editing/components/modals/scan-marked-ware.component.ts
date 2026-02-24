import {Component, Inject, OnInit} from "@angular/core";
import {SystemMessageService} from "../../../shared/services/system-message.service";
import {RequestBlockScreenService} from "../../../shared/services/request-block-screen.service";
import {finalize, tap} from "rxjs/operators";
import {Observable} from "rxjs";
import {BarcodeService} from "../../../shared/services/barcode.service";
import {MAT_DIALOG_DATA, MatDialogRef} from "@angular/material/dialog";
import {NewBarcodeTypes} from "../../../../models/barcode-types.model";

@Component({
  selector: "app-scan-marked-ware",
  templateUrl: "./scan-marked-ware.component.html",
})
export class ScanMarkedWareComponent implements OnInit {

  public wareCode: string
  public wareName: string

  constructor(
    private _sms: SystemMessageService,
    private _barcodeService: BarcodeService,
    private _rbs: RequestBlockScreenService,
    private _dialogRef: MatDialogRef<ScanMarkedWareComponent>,
    @Inject(MAT_DIALOG_DATA) data: {wareCode: string, wareName: string}
  ) {
    this.wareCode = data.wareCode;
    this.wareName = data.wareName;
  }

  ngOnInit() {
  }

  public onScan(value: string): void {
    this.handleInput({value});
  }

  public handleInput(event: { value: string }): void {
    this._rbs.setDownloadScreen()
    this._identifyBarcode(event.value)
      .pipe(
        tap(res => {
          if (res.barcodetype !== NewBarcodeTypes.controlMark) {
            throw new Error('Просканируйте код маркировки')
          }
        }),
        tap(res => {
          if (res.data.code !== this.wareCode) {
            throw new Error(`Вы просканировали штрихкод другого товара: ${res.data.code} - ${res.data.name}.`)
          }
        }),
        finalize(() => this._rbs.finalScreen())
      ).subscribe(
      res => this._successScan(res),
      err => this._sms.systemErrorMessage = err.message || err
    );
  }

  private _successScan(res: any): void {
    this._dialogRef.close({
      barcode: res.barcode,
      data: res.data,
    });
  }

  private _identifyBarcode(barcode: string): Observable<any> {
    return this._barcodeService.identifyBarcode(barcode);
  }
}
