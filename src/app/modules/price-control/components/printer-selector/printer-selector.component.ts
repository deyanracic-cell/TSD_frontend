import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { MatDialog } from '@angular/material';
import {filter, switchMap} from "rxjs/operators";
import {PrinterModalComponent} from "../../../shared/components/printer-modal/printer-modal.component";
import {PrintPriceTagService} from "../../../print-price-tag/services/print-price-tag.service";
import {QueryProgressBarComponent} from "../../../shared/components/query-progress-bar/query-progress-bar.component";
import {IPrinter} from "../../../print-price-tag/models/printer";
import {PriceControlLocalService} from "../../services/price-control.service";

@Component({
    selector: 'app-printer-selector',
    templateUrl: './printer-selector.component.html'
})

export class PriceControlPrinterSelectorComponent implements OnInit {

  @ViewChild(QueryProgressBarComponent)
  qpb: QueryProgressBarComponent;

  public ngOnInit() {
  }

  constructor(
    private _router: Router,
    public route: ActivatedRoute,
    private _localService: PriceControlLocalService,
    private _service: PrintPriceTagService,
    private _dialog: MatDialog,
  ) {}

  public continueWithoutMobilePrinter(): void {
    this._router.navigate(['scanner'], {relativeTo: this.route.parent})
  }

  public selectPrinter(): void {
    this._service.GetPrinters()
      .pipe(
        switchMap(res => {
          const dialogPrint = this._dialog.open(PrinterModalComponent, {
            minWidth: '50vw',
            data: res.printers.filter((printer) => printer.mobile)
          });
          return dialogPrint.afterClosed();
        }),
        filter(res => !!res),
      )
      .subscribe(
        res =>  this.setPrinter(res),
      );
  }

  private setPrinter(printer: IPrinter) {
    this._localService.selectedPrinter = printer;
    this._router.navigate(['scanner'], {relativeTo: this.route.parent})
  }
}
