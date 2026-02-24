import { Component, OnInit, ViewChild } from '@angular/core';
import { RequestBlockScreenComponent } from "../../../../../shared/components/request-block-screen/request-block-screen.component";
import { ActivatedRoute, Router } from "@angular/router";
import { BarcodeService } from "../../../../../shared/services/barcode.service";
import { ApiProductionService } from "../../../../services/api.production.service";
import { SystemMessageService } from "../../../../../shared/services/system-message.service";
import { MatDialog } from "@angular/material/dialog";
import { StoreWareService } from "../../../../store/store-ware.service";
import { ApiCommonService } from "../../../../services/api.common.service";
import { filter, switchMap, tap } from "rxjs/operators";
import { PrinterModalComponent } from "../../../../../shared/components/printer-modal/printer-modal.component";
import { IPrinter } from "../../../../../print-price-tag/models/printer";
import { of } from "rxjs";
import { ApiWareService } from "../../../../services/api.ware.service";
import { PrintFormat } from 'app/modules/moving/models/printing-info';

@Component({
  selector: 'app-print-ware',
  templateUrl: './print-ware.component.html',
  styleUrls: ['./print-ware.component.scss']
})
export class PrintWareComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent) rbs: RequestBlockScreenComponent
  printerGuid: string;
  reprint = false;

  format: PrintFormat = 'A6'

  constructor(private router: Router,
              private route: ActivatedRoute,
              private barcodeService: BarcodeService,
              private api: ApiWareService,
              private commonApi: ApiCommonService,
              public store: StoreWareService,
              private sms: SystemMessageService,
              private dialog: MatDialog) {
  }

  ngOnInit() {
    if (!this.store.internalMoveWares.guid) {
      this.router.navigate(['./'], { relativeTo: this.route.parent })
    }
  }

  openPrinterModal() {
    this.rbs.setDownloadScreen();
    this.commonApi.GetPrinters()
      .pipe(
        tap(() => this.rbs.finalScreen()),
        switchMap(res => {
          const dialogPrint = this.dialog.open(PrinterModalComponent, {
            minWidth: '50vw',
            data: res.printers
          });
          return dialogPrint.afterClosed();
        }),
        filter(res => !!res),
        tap((res: IPrinter) => this.printerGuid = res.guid),
        switchMap(() => {
          return this.api.Print({
            userid: this.commonApi.getUserId(),
            type: 'INTERNALMOVEWARES',
            printerGuid: this.printerGuid,
            guid: this.store.internalMoveWares.guid,
            format: this.format
          })
        })
      )
      .subscribe(
        res => {
          this.rbs.finalScreen();
          if (res.error) {
            this.sms.systemErrorMessage = res.mes
          } else {
            this.sms.systemSuccessMessage = res.mes;
            this.reprint = true;
          }
        },
        error => {
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = error || error.mes || error.message;
        });
  }

  onScan(value) {
    this.changeOn({ value });
  }

  changeOn(scanned: { value: string }): void {
    if (scanned.value) {
      this.rbs.setDownloadScreen();
      this.commonApi.GetPrinters()
        .pipe(
          filter(res => {
            this.printerGuid = res.printers.find(p => p.guid === scanned.value).guid;
            if (this.printerGuid) {
              return true;
            }
            this.rbs.finalScreen();
            this.sms.systemErrorMessage = 'Отсканирован неверный тип штрихкода или этот принтер не подключен';
            return false;
          }),
          switchMap(() => {
            return this.api.Print({
              userid: this.commonApi.getUserId(),
              type: 'INTERNALMOVEWARES',
              printerGuid: this.printerGuid,
              guid: this.store.internalMoveWares.guid,
              format: this.format
            })
          })
        )
        .subscribe(res => {
            this.rbs.finalScreen();
            if (res.error) {
              this.sms.systemErrorMessage = res.mes;
            } else {
              this.sms.systemSuccessMessage = res.mes;
              this.reprint = true;
            }
          },
          error => {
            this.rbs.finalScreen();
            this.sms.systemErrorMessage = error || error.message || error.mes;
          });
    }
  }

  back() {
    if (!this.reprint) {
      this.router.navigate(['/internalmoveproduction'])
    } else {
      this.router.navigate(['../'], { relativeTo: this.route.parent })
    }
  }

  closeWithoutPrinting(): void {
    this.router.navigate(['../'], { relativeTo: this.route.parent })
  }

  setFormat(newFormat: PrintFormat): void {
    this.format = newFormat;
  }
}
