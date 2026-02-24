import { Component, Inject, OnInit, ViewChild } from "@angular/core";
import { MatDialogRef } from "@angular/material";
import { MAT_DIALOG_DATA } from "@angular/material/dialog";
import { ApiReceiptService } from "app/modules/receipt-wares/services/api-receipt.service";
import { CommonReceiptService } from "app/modules/receipt-wares/services/common.service";
import { CalcCommonComponent } from "app/modules/shared/components/calculator/calc-common/calc-common.component";
import { RequestBlockScreenComponent } from "app/modules/shared/components/request-block-screen/request-block-screen.component";
import { BarcodeService } from "app/modules/shared/services/barcode.service";
import { RestService } from "app/modules/shared/services/rest.service";
import { SystemMessageService } from "app/modules/shared/services/system-message.service";
import { filter, finalize } from "rxjs/operators";

@Component({
  selector: "app-weight-modal",
  templateUrl: "./weight-modal.component.html",
})
export class WeightModalComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent) rbs: RequestBlockScreenComponent;

  @ViewChild(CalcCommonComponent)
  commonCalc: CalcCommonComponent;
  constructor(
    public dialogRef: MatDialogRef<WeightModalComponent>,
    @Inject(MAT_DIALOG_DATA)
    public data: Object,
    public apiServices: ApiReceiptService,
    public commonServices: CommonReceiptService,
    private sms: SystemMessageService,
    private barcodeService: BarcodeService
  ) {}

  ngOnInit() {}

  handleFind(event: Object): void {
    this.rbs.setDownloadScreen();
    this.identifyBarcode(event);
  }

  onScan(value) {
    this.handleFind({ value });
  }

  private identifyBarcode(event) {
    this.rbs.setDownloadScreen();
    this.barcodeService
      .identifyBarcode(event["value"])
      .pipe(finalize(() => this.rbs.finalScreen()))
      .subscribe(
        (res: any) => {
          if (!res.error) {
            if (this.data["code"] !== res.data["code"]) {
              this.flowError("Отсканирован ШК другого товара");
            } else {
              this.dialogRef.close(res.data["quantity"]);
            }
          } else {
            this.flowError(res.mes);
          }
        },
        (err: any) => this.flowError(err)
      );
  }

  invokeCalculator(): void {
    this.commonCalc.showModal(
      {
        name: this.data["name"],
        weightbarcode: this.data["weightbarcode"],
        unit: this.data["unit"],
      },
      0,
      // this.data["amount"],
      true
    );
  }

  changeOnCalc(event: Object): void {
    if (event["value"] > 0) {
      this.dialogRef.close(event["value"]);
    }
  }

  // close(): void {
  //   if (this.formGroup.valid) {
  //     this.rbs.setDownloadScreen();
  //     const value = this.formGroup.value;
  //     this.apiServices
  //       .addPalletTrustAnomalies(
  //         this._rest.auth.id,
  //         this.store.userTask.guid,
  //         value.anomalyFormControl && value.anomalyFormControl.length
  //           ? value.anomalyFormControl.map((a) => ({
  //               barcode: this.data.barcode,
  //               anomaly: a,
  //             }))
  //           : [{ barcode: this.data.barcode, anomaly: "" }]
  //       )
  //       .pipe(filter((res) => this.commonServices.isReturnGeneralError(res)))
  //       .subscribe(
  //         (res) => {
  //           this.dialogRef.close(res);
  //           this.sms.systemSuccessMessage = "Аномалия сохранена!";
  //         },
  //         (err) => this.flowError(err)
  //       ),
  //       () => this.rbs.finalScreen();
  //   }
  // }

  private flowError(error): void {
    this.sms.systemErrorMessage = String(error.mes || error);
    this.rbs.finalScreen();
  }
}
