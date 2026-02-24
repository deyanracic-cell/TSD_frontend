import { Component, OnInit, ViewChild } from '@angular/core';
import { filter, switchMap, tap } from "rxjs/operators";
import { PrinterModalComponent } from "../../../../../shared/components/printer-modal/printer-modal.component";
import { RequestBlockScreenComponent } from "../../../../../shared/components/request-block-screen/request-block-screen.component";
import { ActivatedRoute, Router } from "@angular/router";
import { BarcodeService } from "../../../../../shared/services/barcode.service";
import { ApiProductionService } from "../../../../services/api.production.service";
import { StoreProductsService } from "../../../../store/store-products.service";
import { SystemMessageService } from "../../../../../shared/services/system-message.service";
import { MatDialog } from "@angular/material/dialog";
import { IPrinter } from "../../../../../print-price-tag/models/printer";
import { Observable, of } from "rxjs";
import { IResponse } from "../../../../models/response";
import { ApiCommonService } from "../../../../services/api.common.service";
import { PrintFormat } from 'app/modules/moving/models/printing-info';

@Component({
  selector: 'app-print',
  templateUrl: './print-production.component.html',
  styleUrls: ['./print-production.component.scss']
})
export class PrintProductionComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent) rbs: RequestBlockScreenComponent
  printerGuid: string;
  reprint = false;

  format: PrintFormat = 'A6';

  constructor(private router: Router,
              private route: ActivatedRoute,
              private barcodeService: BarcodeService,
              private api: ApiProductionService,
              private commonApi: ApiCommonService,
              public store: StoreProductsService,
              private sms: SystemMessageService,
              private dialog: MatDialog) {
  }

  ngOnInit() {
    if (!this.store.internalMoveProductionWares) {
      this.router.navigate(['./'], { relativeTo: this.route.parent })
    }
  }

  print(): Observable<IResponse> {
    return this.api.Print({
      userid: this.commonApi.getUserId(),
      type: 'INTERNALMOVEPRODUCTION',
      printerGuid: this.printerGuid,
      guid: this.store.internalMoveProductionWares.guid,
      format: this.format
    })
  }

  packingList() {
    if (!this.reprint) {
      this.rbs.setDownloadScreen();
      return this.api.CompleteMoveProduction(this.store.internalMoveProductionWares.guid, 'DONE')
        .pipe(
          switchMap(() => this.print())
        );
    } else {
      return this.print();
    }
  }
  completeProductMove() {{
    if (this.store.internalMoveProductionWares.status === 'PERFORMED') {
      this.rbs.setDownloadScreen();
      return this.api.CompleteMoveProduction(this.store.internalMoveProductionWares.guid, 'DONE')
        .pipe(
          switchMap(() => this.print()),
          switchMap(() => this.api.CompleteInternalOrder(this.store.internalMoveProductionWares.basis.guid))
        );
    } else {
      return this.api.CompleteInternalOrder(this.store.internalMoveProductionWares.basis.guid);
    }
  }}

  completeOrPackingList() {
    if (this.store.completeMode === 'packingList') {
      return this.packingList()
    } else if (this.store.completeMode === 'complete') {
      return this.completeProductMove()
    }
    return of(null);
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
        switchMap(() => this.completeOrPackingList()),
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
        switchMap(() => this.completeOrPackingList())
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

  back() {
    if (!this.reprint) {
      window.history.back();
    } else {
      if (this.store.completeMode === 'packingList') {
        this.router.navigate(['production-list'], { relativeTo: this.route.parent });
      } else if (this.store.completeMode === 'complete') {
        this.router.navigate(['../'], { relativeTo: this.route.parent });
      }
    }
  }

  /**
   * Закрывает перемещение продукции без печати и без закрытия внутреннего заказа.
   */
  closeWithoutPrinting(): void {
    this.api.CompleteMoveProduction(this.store.internalMoveProductionWares.guid, 'DONE')
      .subscribe(
        res => {
          this.rbs.finalScreen();
          if (res.error) {
            this.sms.systemErrorMessage = res.mes
          } else {
            this.sms.systemSuccessMessage = "Документ перемещения закрыт.";
            this.router.navigate(['production-list'], { relativeTo: this.route.parent });
          }
        },
        error => {
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = error || error.mes || error.message;
        }
      )
  }

  setFormat(newFormat: PrintFormat): void {
    this.format = newFormat;
  }

}
