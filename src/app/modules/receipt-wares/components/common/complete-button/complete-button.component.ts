import { Component, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material';
import { ActivatedRoute } from '@angular/router';
import { PrintPriceTagService } from 'app/modules/print-price-tag/services/print-price-tag.service';
import { ApiReceiptService } from 'app/modules/receipt-wares/services/api-receipt.service';
import { CommonReceiptService } from 'app/modules/receipt-wares/services/common.service';
import { StoreReceiptService } from 'app/modules/receipt-wares/store/store-receipt.service';
import { PrinterModalComponent } from 'app/modules/shared/components/printer-modal/printer-modal.component';
import { RequestBlockScreenComponent } from 'app/modules/shared/components/request-block-screen/request-block-screen.component';
import { RestService } from 'app/modules/shared/services/rest.service';
import { SystemMessageService } from 'app/modules/shared/services/system-message.service';
import { of } from 'rxjs';
import { filter, switchMap, tap, map } from 'rxjs/operators';
import { TransitionModalComponent } from '../complete-modal/transition-modal.component';

@Component({
  selector: 'app-complete-button',
  templateUrl: './complete-button.component.html',
  styleUrls: ['./complete-button.component.css']
})
export class CompleteButtonComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  constructor(
    public commonServices: CommonReceiptService,
    public store: StoreReceiptService,
    public apiServices: ApiReceiptService,
    private printPriceTagService: PrintPriceTagService,
    private dialog: MatDialog,
    private route: ActivatedRoute,
    private sms: SystemMessageService,
    private _rest: RestService
  ) { }

  ngOnInit() {
  }

  finishReceipt() {
    this.getPrinters().pipe(
      switchMap(() => this.openDialogToForm()),
      filter((res) => !!res),
      switchMap((res) => this.formReceipt(res))
    ).subscribe(
      (res) => this.redirectAfterSuccessfulExecution('finish-receipt'),
      (err) => this.flowError(err)
    )
  }

  getPrinters() {
    if (this.store.userTask.printAct) {
      return this.printPriceTagService.GetPrinters().pipe(
        switchMap(resTemplates => this.openPrintWindow(resTemplates)),
        filter((res) => !!res),
        tap((res) => this.store.setPrinterGuidInUserTask(res.guid)),
      )
    }
    this.rbs.finalScreen()
    return of({})
  }

  openPrintWindow(res) {
    this.rbs.finalScreen()
    const dialogPrint = this.dialog.open(PrinterModalComponent, {
      minWidth: '50vw',
      data: res.printers
    });
    return dialogPrint.afterClosed();
  }

  openDialogToForm() {
    const dialogRef = this.dialog.open(TransitionModalComponent, {
      data: {
        message: "После завершения изменить состав сформированной документа ПН будет не возможно. Сформировать?",
        cancel: "Отмена",
        submit: "Сформировать"
      },
    })
    return dialogRef.afterClosed()
  }

  formReceipt(res) {
    if (res) {
      this.rbs.setDownloadScreen();
      return this.apiServices.changeTaskStatus(this._rest.auth.id, this.store.userTask.guid,
        "DONE", this.store.userTask.printerGuid)
        .pipe(
          filter((res) => this.commonServices.isReturnGeneralError(res)),
          tap((res) => { this.store.setInvoiceСonfirmationStringToArray(res.mes) })
        )
    }
    return of({})
  }

  redirectAfterSuccessfulExecution(path: string) {
    this.rbs.finalScreen();
    this.commonServices.redirect(path, this.route)
  }

  flowError(error) {
    this.sms.systemErrorMessage = String(error.mes || error);
    this.rbs.finalScreen();
  }
}
