import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import { StoreProductsService } from "../../../../store/store-products.service";
import { MatDialog, MatDialogRef } from "@angular/material/dialog";
import { ConfirmModalComponent } from "../../../common/confirm-modal/confirm-modal.component";
import { filter, switchMap, tap } from "rxjs/operators";
import { ApiProductionService } from "../../../../services/api.production.service";
import { RequestBlockScreenComponent } from "../../../../../shared/components/request-block-screen/request-block-screen.component";
import { SystemMessageService } from "../../../../../shared/services/system-message.service";

@Component({
  selector: 'app-complete',
  templateUrl: './complete-production.component.html',
  styleUrls: ['./complete-production.component.scss']
})
export class CompleteProductionComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent) rbs: RequestBlockScreenComponent

  constructor(private router: Router,
              private route: ActivatedRoute,
              public store: StoreProductsService,
              private dialog: MatDialog,
              private api: ApiProductionService,
              private sms: SystemMessageService) {
  }

  ngOnInit() {
    if (!this.store.internalMoveProductionWares) {
      this.router.navigate(['./'], { relativeTo: this.route.parent })
    }
  }

  backToScan() {
    this.router.navigate(['production-list'], { relativeTo: this.route.parent });
  }

  complete(mode: 'packingList' | 'complete' | 'cancel') {
    this.store.completeMode = mode;
    let dialogRef: MatDialogRef<ConfirmModalComponent>
    switch (mode) {
      case "complete":
        dialogRef = this.dialog.open(ConfirmModalComponent, {
          data: {
            message: `После завершения изменить состав сформированного паллета перемещения
            ${this.store.internalMoveProductionWares.palletBarCode}
              и документа расходной накладной будет не возможно. Работа с данным ВЗ будет завершена. Завершить?`,
            submit: 'Завершить',
            cancel: 'Отмена'
          },
          panelClass: 'custom-dialog-container',
          minWidth: '100vw'
        });
        dialogRef.afterClosed()
          .pipe(
            filter(res => !!res)
          )
          .subscribe(
            () => this.router.navigate(['print'], { relativeTo: this.route.parent }),
            error => {
              this.sms.systemErrorMessage = error || error.message || error.mes;
            }
          )
        break;
      case "packingList":
        dialogRef = this.dialog.open(ConfirmModalComponent, {
          data: {
            message: `После печати пакинг-листа изменить состав сформированного паллета перемещения
             ${this.store.internalMoveProductionWares.palletBarCode} и документа расходной накладной
              на просканированный товар будет не возможно. Напечатать пакинг-лист?`,
            submit: 'Напечатать',
            cancel: 'Отмена'
          },
          panelClass: 'custom-dialog-container',
          minWidth: '100vw'
        });
        dialogRef.afterClosed()
          .pipe(
            filter(res => !!res)
          )
          .subscribe(
            () => this.router.navigate(['print'], { relativeTo: this.route.parent }),
            error => {
              this.sms.systemErrorMessage = error || error.message || error.mes;
            }
          )
        break;
      case "cancel":
        dialogRef = this.dialog.open(ConfirmModalComponent, {
          data: {
            message: `Вы уверены, что вам не нужен текущий документ перемещения?
            Документ будет удалён со всеми введёнными данными.`,
            submit: 'Да, удалить документ',
            cancel: 'Нет, вернуться назад'
          },
          panelClass: 'custom-dialog-container',
          minWidth: '100vw'
        });
        dialogRef.afterClosed()
          .pipe(
            filter(res => !!res),
            tap(() => this.rbs.setDownloadScreen()),
            switchMap(() => this.api.CompleteMoveProduction(this.store.internalMoveProductionWares.guid, 'CLOSE'))
          )
          .subscribe(
            () => {
              this.router.navigate(['../'], { relativeTo: this.route.parent });
              this.rbs.finalScreen();
            },
            error => {
              this.rbs.finalScreen();
              this.sms.systemErrorMessage = error || error.message || error.mes;
            }
          )
        break;
    }
  }

}
