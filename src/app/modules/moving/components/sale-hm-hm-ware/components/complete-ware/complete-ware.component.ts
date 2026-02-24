import {Component, Injectable, OnInit, ViewChild} from '@angular/core';
import { MatDialog } from "@angular/material/dialog";
import { ConfirmModalComponent } from "../../../common/confirm-modal/confirm-modal.component";
import { filter, switchMap, tap } from "rxjs/operators";
import { CancelModeComponent } from "./modals/cancel-mode/cancel-mode.component";
import { ActivatedRoute, Router } from "@angular/router";
import { of } from "rxjs";
import { CancelModeCompleteComponent } from "./modals/cancel-mode-complete/cancel-mode-complete.component";
import { RequestBlockScreenComponent } from "../../../../../shared/components/request-block-screen/request-block-screen.component";
import { SystemMessageService } from "../../../../../shared/services/system-message.service";
import { ApiWareService } from "../../../../services/api.ware.service";
import { StoreWareService } from "../../../../store/store-ware.service";
import { CancelModeScanAnotherPalletComponent } from "./modals/cancel-mode-scan-another-pallet/cancel-mode-scan-another-pallet.component";
import { IWare } from "../../../../models/ware/move-wares";
import { ApiCommonService } from "../../../../services/api.common.service";
import { CalcCommonComponent } from "../../../../../shared/components/calculator/calc-common/calc-common.component";
import { BarcodeService } from "../../../../../shared/services/barcode.service";
import { WaresListComponent } from "../wares-list/wares-list.component";
import {SvgIconRegistryService} from "angular-svg-icon";

@Component({
  selector: 'app-complete-ware',
  templateUrl: './complete-ware.component.html',
  styleUrls: ['./complete-ware.component.scss']
})

export class CompleteWareComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent) rbs: RequestBlockScreenComponent;
  @ViewChild(CalcCommonComponent) calc: CalcCommonComponent;

  waresBySites: { site: string, wares: IWare[] }[] = [];
  pickedWare: IWare;
  waresListChanged = false;

  constructor(private dialog: MatDialog,
              private route: ActivatedRoute,
              private router: Router,
              private sms: SystemMessageService,
              private api: ApiWareService,
              private commonApi: ApiCommonService,
              public store: StoreWareService,
              private barcodeService: BarcodeService,
              private iconReg: SvgIconRegistryService,
              private waresListComponent: WaresListComponent) {
  }

  ngOnInit() {
    this.iconReg.loadSvg('../../../../../../../assets/img/icons8.svg', 'trash-icon').subscribe();
    if (!this.store.internalMoveWares.guid) {
      this.router.navigate(['./'], { relativeTo: this.route.parent })
    } else {
      this.groupWaresBySites();
    }
  }

  groupWaresBySites() {
    this.rbs.setDownloadScreen();
    this.api.GetRowsOnMovingPallet(this.store.internalMoveWares.guid)
      .subscribe(res => {
        const map = res.data.waresSet.reduce(
          (acc, ware) => {
            if (!acc[ware.site]) {
              acc[ware.site] = { site: ware.site, wares: [ware] };
            } else {
              acc[ware.site].wares.push(ware);
            }
            return acc;
          }, {})
        this.waresBySites = Object.values(map);
        this.store.saveWaresBySites = this.waresBySites
        this.rbs.finalScreen();
      })
  }

  deleteWare(numCode: string, palletBarcode?: string): void {
    const dialogRef = this.dialog.open(ConfirmModalComponent, {
      data: {
        message: 'Очистить добавленные товары?',
        submit: 'Очистить',
        cancel: 'Отмена'
      }
    })

    dialogRef.afterClosed()
      .pipe(
        filter(res => !!res)
      )
      .subscribe(() => {
        this.delWareQuantity(numCode, palletBarcode);
        this.waresListComponent.delWareQuantity(numCode);
        this.waresListChanged = true;
      })
  }

  // Функция отвечающая за удаление товара--------------------------------------------------
  delWareQuantity (code: string, palletBarcode?: string): void {
    this.barcodeService.identifyBarcode(code)
      .pipe(
        filter(res => {
          if (res.error) {
            this.rbs.finalScreen();
            this.sms.systemErrorMessage = res.mes;
            return false
          }
          return true;
        }),
        switchMap(res => {
          this.rbs.setDownloadScreen();
          // После перезагрузки страницы если товар уже был добавлен в список на перемещение
          // то его код паллета сбрасываеться из store.scannedSite.barcode поэтому
          // поэтому мы заполняем его из другого массива ------------------------------
          const ware = this.store.internalMoveWares.waresSet.find(
            w => w.waresCode === res.data.code); // Ищем код паллета с товарами
          if (!this.store.scannedSite.barcode && ware) {
            this.store.scannedSite.barcode = ware.palletbarcode;
          }
          return this.api.DeleteWares({
            type: 'INTERNALMOVEWARES',
            guid: this.store.internalMoveWares.guid,
            waresCode: res.data.code,
            palletbarcode: palletBarcode
          })
        })
      )
      .subscribe(
        res => {
          this.groupWaresBySites();
          this.rbs.finalScreen();
        },
        error => {
          console.error(error)
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = error.message || error.mes || error;
        }
      );
  }

  complete() {
    const dialogRef = this.dialog.open(ConfirmModalComponent, {
      data: {
        message: `После завершения изменить состав сформированного паллета перемещения и документа будет не возможно. Завершить?`,
        submit: 'Завершить',
        cancel: 'Отмена'
      },
      panelClass: 'custom-dialog-container',
      minWidth: '100vw'
    });
    dialogRef.afterClosed()
      .pipe(
        filter(res => !!res),
        switchMap(() => this.api.ChangeStatusDocument(this.store.internalMoveWares.guid, 'DONE'))
      )
      .subscribe(
        () => {
          this.store.lastWaresPalet = []
          this.store.waresOutPallet = []
          this.store.allWaresCodeInPallet = []
          this.router.navigate(['print'], { relativeTo: this.route.parent })},
        error => {
          this.sms.systemErrorMessage = error || error.message || error.mes;
        }
      )
  }

  cancel() {
    const dialogRef = this.dialog.open(ConfirmModalComponent, {
      data: {
        message: `Вы уверены, что вам не нужен текущий документ перемещения?`,
        submit: 'Да, удалить документ',
        cancel: 'Нет'
      },
      panelClass: 'custom-dialog-container'
    })

    dialogRef.afterClosed()
      .pipe(
        filter(res => !!res),
        switchMap(() => {
          if (this.waresBySites.length) {
            return this.dialog.open(CancelModeComponent, {
              panelClass: 'custom-dialog-container',
              minWidth: '100vw'
            })
              .afterClosed()
              .pipe(
                switchMap((res: 'return' | 'move' | 'cancel') => {
                  switch (res) {
                    case "cancel":
                      return of(null);
                    case "move":
                      const dialog = this.dialog.open(CancelModeScanAnotherPalletComponent);

                      return dialog.afterClosed()
                        .pipe(
                          filter(res0 => !!res0),
                          switchMap(res0 => {
                            this.rbs.setDownloadScreen();
                            return this.api.ChangePallet(this.store.internalMoveWares.guid, res0)
                          }),
                          tap(() => this.rbs.finalScreen()),
                          switchMap(() => {
                            return this.dialog.open(CancelModeCompleteComponent)
                              .afterClosed()
                              .pipe(
                                tap(
                                  () => this.router.navigate(['../'], { relativeTo: this.route.parent })
                                ),
                              );
                          })
                        )
                    case "return":
                      this.rbs.setDownloadScreen();
                      this.store.lastWaresPalet = []
                      this.store.waresOutPallet = []
                      this.store.allWaresCodeInPallet = []
                      return this.api.ChangeStatusDocument(this.store.internalMoveWares.guid, 'CLOSE')
                        .pipe(
                          filter(res0 => !!res0),
                          tap(() => this.rbs.finalScreen()),
                          switchMap(() => {
                            return this.dialog.open(CancelModeCompleteComponent)
                              .afterClosed()
                              .pipe(
                                tap(
                                  () => this.router.navigate(['../'], { relativeTo: this.route.parent })
                                ),
                              );
                          })
                        )
                  }
                })
              )
          } else {
            this.rbs.setDownloadScreen();
            this.store.lastWaresPalet = []
            this.store.waresOutPallet = []
            this.store.allWaresCodeInPallet = []
            return this.api.ChangeStatusDocument(this.store.internalMoveWares.guid, "CLOSE")
              .pipe(
                tap(
                  () => this.router.navigate(['../'], { relativeTo: this.route.parent })
                )
              );
          }
        })
      )
      .subscribe(
        () => this.rbs.finalScreen(),
        error => {
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = error || error.message || error.mes;
        })
  }

  back() {
    this.router.navigate(
      ['wares-list'],
      {
        relativeTo: this.route.parent,
        queryParams: {
          'waresListChanged': this.waresListChanged
        }
      })
  }

  changeOnCalc(event) {
    this.rbs.setDownloadScreen();
    this.api.PutRowOnMovingPallet({
      userid: this.commonApi.getUserId(),
      type: 'INTERNALMOVEWARES',
      guid: this.store.internalMoveWares.guid,
      setMode: true,
      waresCode: this.pickedWare.waresCode,
      quantity: +event.value,
      unitName: this.pickedWare.unitName,
      unitRatio: '1',
      palletbarcode: this.pickedWare.palletbarcode
    })
      .subscribe(
        res => {
          if (this.store.internalMoveWares.guid) {
            this.store.updateWare(res.data.waresSet.find(w => w.waresCode === this.pickedWare.waresCode));
          }
          this.pickedWare.quantityData = res.data.waresSet.find(w => w.waresCode === this.pickedWare.waresCode).quantityData;
          this.rbs.finalScreen();
        },
        error => {
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = error.message || error.mes || error;
        }
      )
  }

  updateQuantity(ware: IWare, quantity: number) {
    this.rbs.setDownloadScreen()
    this.barcodeService.identifyBarcode(ware.waresCode)
      .subscribe(res => {
        ware.weightbarcode = res.data.weightbarcode;
        ware.unitRatio = res.data.unit.ratio;
        this.pickedWare = ware;
        this.rbs.finalScreen();
        this.calc.showModal({
          name: ware.waresName,
          weightbarcode: ware.weightbarcode,
          unit: {
            name: ware.unitName,
            ratio: +ware.unitRatio
          }
        }, quantity)
      })
  }
}
