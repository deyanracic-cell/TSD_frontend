import { Component, OnInit, ViewChild } from '@angular/core';
import { StoreProductsService } from "../../../../store/store-products.service";
import { SystemMessageService } from "../../../../../shared/services/system-message.service";
import { RequestBlockScreenComponent } from "../../../../../shared/components/request-block-screen/request-block-screen.component";
import { ActivatedRoute, Router } from "@angular/router";
import { filter, map, switchMap, tap } from "rxjs/operators";
import { ApiProductionService } from "../../../../services/api.production.service";
import { BarcodeService } from "../../../../../shared/services/barcode.service";
import { CalcCommonComponent } from "../../../../../shared/components/calculator/calc-common/calc-common.component";
import { IWare } from "../../../../models/production/move-production";
import { of } from "rxjs";
import { ApiCommonService } from "../../../../services/api.common.service";
import { ConfirmModalComponent } from "../../../common/confirm-modal/confirm-modal.component";
import { MatDialog } from "@angular/material/dialog";
import {SvgIconRegistryService} from "angular-svg-icon";

@Component({
  selector: 'app-production-list',
  templateUrl: './production-list.component.html',
  styleUrls: ['./production-list.component.scss']
})
export class ProductionListComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent) rbs: RequestBlockScreenComponent;
  @ViewChild(CalcCommonComponent) calc: CalcCommonComponent;

  scannedWare: IWare;
  flowSwitch: boolean

  constructor(public store: StoreProductsService,
              private route: ActivatedRoute,
              private router: Router,
              private api: ApiProductionService,
              private commonApi: ApiCommonService,
              private sms: SystemMessageService,
              private barcodeService: BarcodeService,
              private dialog: MatDialog,
              private iconReg: SvgIconRegistryService) {
  }

  ngOnInit() {
    this.iconReg.loadSvg('../../../../../../../assets/img/icons8.svg', 'trash-icon').subscribe();
    this.flowSwitch = true
    this.rbs.setDownloadScreen();
    if (!this.store.internalMoveProduction) {
      this.router.navigate(['./'], { relativeTo: this.route.parent });
      return;
    }
    this.api.GetInternalMoveProductionWares(this.store.internalMoveProduction.guid)
      .pipe(
        switchMap(res => {
          if (res.data.status === 'DONE') {
            return this.api.CreateInternalMoveProduction({
              userid: this.commonApi.getUserId(),
              type: 'INTERNALORDER',
              guid: this.store.internalMoveProductionWares.basis.guid
            })
              .pipe(
                switchMap(res0 => this.api.GetInternalMoveProductionWares(res0.data.guid))
              )
          } else {
            return of(res)
          }
        }),
        tap(res0 => this.store.internalMoveProductionWares = res0.data),
      )
      .subscribe(

        () => this.rbs.finalScreen(),
        error => {
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = error.message || error;
        })
  }

  filteredWares(): IWare[] {
    return this.store.internalMoveProductionWares.wares
  }

  toggleScanMode() {
    if (this.flowSwitch) {
      this.store.scanMode = this.store.scanMode === 'flow' ? 'nonFlow' : 'flow';
    }
  }

  onScan(value) {
    this.changeOn({ value });
  }

  back() {
    this.router.navigate(['complete'], { relativeTo: this.route.parent })
  }

  delQuantity(code): void {
    this.barcodeService.identifyBarcode(code)
      .pipe(
        filter(res => {
          if (res.data.quantity !== '0') {
            return true;
          }
          this.rbs.finalScreen();
          throw new Error('Нельзя удалить нулевое значение');
        }),
        switchMap(res => {
          this.scannedWare = this.store.internalMoveProductionWares.wares.find(w => w.code === res.data.code);

          if (this.scannedWare.quantity === 0) {
            this.rbs.finalScreen();
            throw new Error('Нельзя удалить нулевое значение');
          }
          this.rbs.setDownloadScreen();
          return this.api.DelInternalMoveProduction({
            type: 'INTERNALMOVEPRODUCTION',
            guid: this.store.internalMoveProductionWares.guid,
            waresBarcode: this.scannedWare.code,
          })
            .pipe(
              switchMap(res1 => this.api.GetInternalMoveProductionWares(res1.data.guid))
            )
        })
      )
      .subscribe(
        res => {
          const ware = res.data.wares.find(w => w.code === this.scannedWare.code);
          this.scannedWare.quantity = ware.quantity;
          this.scannedWare.fact = ware.fact
          this.store.sortWaresAccomplishScannedWare(this.scannedWare);
          this.rbs.finalScreen()
        },
        error => {
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = error.mes || error.message || error;
        }
      );
  }

  navigate(numCode): void {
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
        this.delQuantity(numCode);
      })
  }

  changeOn(scanned: { value: string }): void {
    if (scanned.value.length === 0) {
      return;
    }
    this.rbs.setDownloadScreen();
    this.flowSwitch = false
    this.barcodeService.identifyBarcode(scanned.value)
      .pipe(
        filter(res => {
          if (res.barcodetype === 'WARES') {
            return true;
          }
          this.rbs.finalScreen();
          this.flowSwitch = true
          window.scrollTo(0, 0)
          throw new Error('Отсканирован неверный тип штрихкода');
        }),
        filter(res => {
          if (this.store.internalMoveProductionWares.wares.some(w => w.code === res.data.code)) {
            return true;
          }
          this.rbs.finalScreen();
          this.flowSwitch = true
          window.scrollTo(0, 0)
          throw new Error('Просканированной позиции нет в списке');
        }),
        switchMap(res => {
          this.scannedWare = this.store.internalMoveProductionWares.wares.find(w => w.code === res.data.code);
          if (this.store.scanMode === 'nonFlow') {
            this.rbs.finalScreen();
            this.flowSwitch = true
            window.scrollTo(0, 0)
            this.calc.showModal(res.data, this.scannedWare.quantity);
            return of();
          } else {
            if (res.data.weightbarcode && res.barcode.length === 13 || !res.data.weightbarcode) {
              this.rbs.setDownloadScreen();
              return this.api.AddWaresFact({
                userid: this.commonApi.getUserId(),
                type: 'INTERNALMOVEPRODUCTION',
                guid: this.store.internalMoveProductionWares.guid,
                flowMode: this.store.scanMode === 'flow',
                waresBarcode: res.data.code,
                quantity: (res.data.unit.ratio * res.data.quantity).toString(),
                unit: this.scannedWare.unitName
              })
                .pipe(
                  map(res1 => {
                    if (!res1.error) {
                      const ware = res1.data.wares.find(w => w.code === this.scannedWare.code);
                      this.scannedWare.quantity = ware.quantity;
                      this.scannedWare.fact = ware.fact
                      window.scrollTo(0, 0)
                      this.store.sortWaresAccomplishScannedWare(this.scannedWare);
                      return res1;
                    }
                    this.flowSwitch = true
                    window.scrollTo(0, 0)
                    throw new Error(res1.mes)
                  })
                )
            } else {
              this.flowSwitch = true
              window.scrollTo(0, 0)
              throw new Error('При поточном счете нельзя сканировать короткий ШК')
            }
          }
        })
      )
      .subscribe(
        () => {
          this.rbs.finalScreen();
          this.flowSwitch = true
          },
        error => {
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = error.mes || error.message || error;
          window.scrollTo(0, 0)
          this.flowSwitch = true
        }
      );
  }

  public changeOnCalc(event: { value: string }): void {
    this.rbs.setDownloadScreen();
    this.api.AddWaresFact({
      userid: this.commonApi.getUserId(),
      type: 'INTERNALMOVEPRODUCTION',
      guid: this.store.internalMoveProductionWares.guid,
      flowMode: this.store.scanMode === 'flow',
      waresBarcode: this.scannedWare.code,
      quantity: event.value,
      unit: this.scannedWare.unitName
    })
      .pipe(
        filter(res => {
          if (!res.error) {
            return true;
          }
          throw new Error(res.mes);
        })
      )
      .subscribe(
        res => {
          const ware = res.data.wares.find(w => w.code === this.scannedWare.code);
          this.scannedWare.quantity = ware.quantity;
          this.scannedWare.fact = ware.fact
          this.store.sortWaresAccomplishScannedWare(this.scannedWare);
          this.rbs.finalScreen();
        },
        error => {
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = error.message || error;
        }
      )
  }
}
