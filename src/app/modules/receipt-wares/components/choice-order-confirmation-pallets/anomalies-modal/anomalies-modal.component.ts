import { Component, Inject, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MatDialogRef, MatSelectionList } from "@angular/material";
import { MAT_DIALOG_DATA } from "@angular/material/dialog";
import { IPalletOfTask } from "app/modules/receipt-wares/models/receipt";
import { ApiReceiptService } from "app/modules/receipt-wares/services/api-receipt.service";
import { CommonReceiptService } from "app/modules/receipt-wares/services/common.service";
import { StoreReceiptService } from "app/modules/receipt-wares/store/store-receipt.service";
import { RequestBlockScreenComponent } from "app/modules/shared/components/request-block-screen/request-block-screen.component";
import { RestService } from "app/modules/shared/services/rest.service";
import { SystemMessageService } from "app/modules/shared/services/system-message.service";
import { filter } from "rxjs/operators";

@Component({
  selector: "app-anomalies-modal",
  templateUrl: "./anomalies-modal.component.html",
})
export class AnomaliesModalComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent) rbs: RequestBlockScreenComponent;
  formGroup: FormGroup;
  constructor(
    public dialogRef: MatDialogRef<AnomaliesModalComponent>,
    @Inject(MAT_DIALOG_DATA)
    public data: IPalletOfTask,
    public store: StoreReceiptService,
    private _rest: RestService,
    public apiServices: ApiReceiptService,
    public commonServices: CommonReceiptService,
    private sms: SystemMessageService,
    private fb: FormBuilder
  ) {}

  ngOnInit() {
    this.formGroup = this.fb.group({
      anomalyFormControl: [this.data.anomalies],
    });
  }

  close(): void {
    if (this.formGroup.valid) {
      this.rbs.setDownloadScreen();
      const value = this.formGroup.value;
      this.apiServices
        .addPalletTrustAnomalies(
          this._rest.auth.id,
          this.store.userTask.guid,
          value.anomalyFormControl && value.anomalyFormControl.length
            ? value.anomalyFormControl.map((a) => ({
                barcode: this.data.barcode,
                anomaly: a,
              }))
            : [{ barcode: this.data.barcode, anomaly: "" }]
        )
        .pipe(filter((res) => this.commonServices.isReturnGeneralError(res)))
        .subscribe(
          (res) => {
            this.dialogRef.close(res);
            this.sms.systemSuccessMessage = "Аномалия сохранена!";
          },
          (err) => this.flowError(err)
        ),
        () => this.rbs.finalScreen();
    }
  }

  private flowError(error): void {
    this.sms.systemErrorMessage = String(error.mes || error);
    this.rbs.finalScreen();
  }
}
