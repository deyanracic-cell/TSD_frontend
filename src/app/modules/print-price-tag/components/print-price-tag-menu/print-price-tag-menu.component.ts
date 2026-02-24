import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PrintPriceTagService } from '../../services/print-price-tag.service';
import { PrintPriceTagStoreService } from '../../stores/print-price-tag-store.service';
import { RequestBlockScreenComponent } from "../../../shared/components/request-block-screen/request-block-screen.component";
import { SystemMessageService } from "../../../shared/services/system-message.service";
import {MatDialog} from "@angular/material/dialog";
import {openDialogYesNo} from "../../../../helpers/dialogs";
import {filter, switchMap} from "rxjs/operators";
import {PrinterModalComponent} from "../../../shared/components/printer-modal/printer-modal.component";

@Component({
  selector: 'app-print-price-tag-menu',
  templateUrl: './print-price-tag-menu.component.html',
  styleUrls: ['./print-price-tag-menu.component.scss']
})
export class PrintPriceTagMenuComponent implements OnInit {

  quantityRevaluationListToday = 0
  quantityRevaluationListPromo = 0;

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  constructor(private router: Router,
              private route: ActivatedRoute,
              private printPriceTagApiService: PrintPriceTagService,
              private store: PrintPriceTagStoreService,
              private sms: SystemMessageService,
              private _dialog: MatDialog,
              ) {
  }

  getQuantityTasks(futuretasks: boolean){

    // Общее количество заданий на печать ценников сейчас
    this.rbs.setDownloadScreen();

    this.printPriceTagApiService.GetQuantityTasks(this.store.getUserId(), futuretasks)
    .subscribe(
      res => {
        futuretasks ? this.quantityRevaluationListPromo = res.quantity || 0 :
        this.quantityRevaluationListToday = res.quantity || 0;
        this.rbs.finalScreen();
      },
      error => {
        this.rbs.finalScreen();
        this.sms.systemErrorMessage = error.message;
      })
  }

  ngOnInit() {
    this.getQuantityTasks(false) // Количество заданий на печать ценников сегодня
    this.getQuantityTasks(true)  // Количество заданий на печать ценников на будущее промо
    this.store.flagEdit = false;
    openDialogYesNo(this._dialog, "Печать ценников.", "Печать ценники на мобильный принтер?").subscribe(
      (res) => {
        this.store.useMobilePrinter = res === true;
        if (this.store.useMobilePrinter) {
          this._selectPrinter()
        }
      }
    )
  }

  private _selectPrinter(): void {
    this.rbs.setDownloadScreen();
    this.printPriceTagApiService.GetPrinters()
      .pipe(
        switchMap(res => {
          this.rbs.finalScreen();
          const dialogPrint = this._dialog.open(PrinterModalComponent, {
            minWidth: '50vw',
            data: res.printers.filter((printer) => printer.mobile)
          });
          return dialogPrint.afterClosed();
        }),
        filter(res => !!res),
      )
      .subscribe(
        res => {
          this.store.userSelectedPrinter = res
        },
        error => {
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = error.message;
        }
      );
  }

  navigateTo(path: string, futuretasks: boolean): void {
    this.store.futuretasks = futuretasks
    this.router.navigate([path], { relativeTo: this.route.parent });
  }
}
