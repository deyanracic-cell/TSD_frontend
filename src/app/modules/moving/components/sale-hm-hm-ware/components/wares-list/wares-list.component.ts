import {Component, Injectable, OnInit, ViewChild} from '@angular/core';
import { filter, switchMap, tap } from "rxjs/operators";
import { Observable, of, Subscription } from "rxjs";
import { ActivatedRoute, Router } from "@angular/router";
import { SystemMessageService } from "../../../../../shared/services/system-message.service";
import { BarcodeService } from "../../../../../shared/services/barcode.service";
import { StoreWareService } from "../../../../store/store-ware.service";
import { RequestBlockScreenComponent } from "../../../../../shared/components/request-block-screen/request-block-screen.component";
import { CalcCommonComponent } from "../../../../../shared/components/calculator/calc-common/calc-common.component";
import { MatDialog } from "@angular/material/dialog";
import { ConfirmModalComponent } from "../../../common/confirm-modal/confirm-modal.component";
import { ApiWareService } from "../../../../services/api.ware.service";
import { ApiCommonService } from "../../../../services/api.common.service";
import { IPalletBarcodeInfoWare, IHttpMoveWares, IHttpMoveWaresPallet, IWare } from "../../../../models/ware/move-wares";
import { convertToBoolean } from 'app/helpers/utils';

@Component({
  selector: 'app-wares-list',
  templateUrl: './wares-list.component.html',
  styleUrls: ['./wares-list.component.scss']
})

@Injectable({
  providedIn: 'root'
})

export class WaresListComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent) rbs: RequestBlockScreenComponent;
  @ViewChild(CalcCommonComponent) calc: CalcCommonComponent;

  scannedWare: IWare = null;
  desplayPalletLable = true;
  barcodeType: string;

  private querySubscription: Subscription;

  constructor(public store: StoreWareService,
              private route: ActivatedRoute,
              private router: Router,
              private api: ApiWareService,
              private commonApi: ApiCommonService,
              private sms: SystemMessageService,
              private barcodeService: BarcodeService,
              private dialog: MatDialog
  ) {
  }

  ngOnInit() {

    if (!this.store.internalMoveWares.guid && this.store.internalMoveWares.type) {
      this.router.navigate(['./'], { relativeTo: this.route.parent })
    }
    if (!this.store.internalMoveWares.guid && !this.store.internalMoveWares.type) {
      this.sms.systemErrorMessageWares;
      this.router.navigate(['../'], { relativeTo: this.route.parent })
    }
    if (this.store.scannedSite.barcode && this.store.flag !== 'SALE') {
      this.changeOn({ value: this.store.scannedSite.barcode })
    }

    // Обработчик обновления списка товаров, если он был изменен на странице complete-ware.
    this.querySubscription = this.route.queryParams.subscribe(
      (queryParam: any) => {
        if (convertToBoolean(queryParam['waresListChanged'])) {
          this.changeOn({'value': this.store.scannedSite.barcode});
        }
      }
    );
  }

  toggleScanMode() {
    this.store.scanMode = this.store.scanMode === 'flow' ? 'nonFlow' : 'flow';
  }

  moveAllConfirm() {
    const dialogRef = this.dialog.open(ConfirmModalComponent, {
      data: {
        message: `Весь товар с паллета (места) ${this.store.scannedSite.barcode} будет перемещён на паллет-перемещения. Вы уверены?`,
        submit: 'Да',
        cancel: 'Отмена'
      }
    });

    dialogRef.afterClosed()
      .pipe(
        filter(res => !!res),
        switchMap(
          () =>  {
            this.rbs.setDownloadScreen();

            return this.api.MoveAll({
              userid: this.commonApi.getUserId(),
              guid: this.store.internalMoveWares.guid,
              type: 'INTERNALMOVEWARES',
              palletbarcode: this.store.scannedSite.barcodeOfsite ?
              this.store.scannedSite.barcodeOfsite : this.store.scannedSite.barcode})
          }
        ),
        filter(res => {
          if (res.error) {
            this.rbs.finalScreen();
            this.sms.systemErrorMessage = res.mes;
            return false
          }
          return true;
        }),
      )
      .subscribe(
        (result) => {
          if (result) {
            this.rbs.finalScreen();
            // this.router.navigate(['./'], { relativeTo: this.route.parent, queryParams: {'waresListChanged': true}})
            this.router.navigate(
              ['wares-list'],
              {
                relativeTo: this.route.parent,
                queryParams: {
                  'waresListChanged': true
                }
              })
          }
        },

        error => {
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = error || error.message || error.mes;
        }
      );
  }

  list() {
    this.router.navigate(['complete'], { relativeTo: this.route.parent })
  }

  onScan(value) {
    this.changeOn({ value });
  }

  findPalletOfSite(data) {
      this.store.scannedSite.barcodeOfsite = data.find((item) => {
        return item.pallet.slice(0, 2) === 'PV'
      }).pallet
  }

  /**
   * Формирует пайп обработки данных просканированной палеты.
   * @returns
   */
  palletInfoPipe() {
    return this.api.PalletInfo(this.store.palletCodeSelection()).pipe(
      tap((res) => this.findPalletOfSite(res.data)),
      switchMap((res) => this.api.GetPallet(this.store.palletCodeSelection())),
      switchMap((res) => this.groupPalletWares(res.waresSet, res.selectedMp.code)),
      switchMap(() => this.groupWares(this.store.palletCodeSelection())
      )
    );
  }


  /**
   * Метод выполняет  фильтрацию данных в 'месте продажи'.
   * @param waresCode
   */
  filterWares(waresCode?) {
    if (this.store.flag === 'PALLET') {
      if (waresCode !== undefined) {
        if (this.store.lastWaresPalet.indexOf(waresCode) === -1) {
          this.store.lastWaresPalet.push(waresCode)
        }
      } else {
        for (const wareSet of this.store.allWares) {
          if (this.store.allWaresCodeInPallet.length > 0 && this.store.allWaresCodeInPallet.indexOf(wareSet.data.waresCode) === -1) {
            this.store.allWaresCodeInPallet.push(wareSet.data.waresCode)
          }
          if (wareSet.data.quantityData[0].quantity > 0 && waresCode !== wareSet.data.waresCode &&
            this.store.lastWaresPalet.indexOf(wareSet.data.waresCode) === -1) {
            this.store.lastWaresPalet.push(wareSet.data.waresCode)
          }
        }
      }
    } else if (this.store.flag === 'SALE' && waresCode !== undefined) {
      this.store.lastWaresPalet.forEach((item, index) => {
        if (item === waresCode) {
          this.store.lastWaresPalet.splice(index, 1);
        }
      });
    } else if (this.store.flag === 'SALE' && waresCode !== undefined && this.store.allWaresCodeInPallet.indexOf(waresCode) === -1 &&
      this.store.waresOutPallet.indexOf(waresCode) === -1 &&
      this.store.saveAllWares.find(w => w.data.waresCode === waresCode) === undefined) {
      this.store.waresOutPallet.push(waresCode)
    }
  }

  /**
   * Обновляет список перемещаемых товаров по результатам сканирования.
   * @param response данные просканированного/введеннго штрихкода.
   * @returns
   */
  updateWaresList(response) {
    this.store.scannedWare = null

    if (response.barcodetype === 'PALLET') {
      return this.updatePalletWaresList(response);
    } else if (response.barcodetype === 'SITE') {
      return this.updateSiteWaresList(response);
    } else if (false && response.barcodetype === 'WARES' && response.data.isMercury) {
      if (!this.store.scannedSite.barcode && !this.store.scannedSite.barcodeOfsite) {
        throw new Error('Перед сканированием товара, отсканируйте паллет/место')
      }

      this.store.scannedWare = response
      this.router.navigate(['mercury-wares'], { relativeTo: this.route.parent })
    } else if (response.barcodetype === 'WARES') {
      this.store.scannedWare = response

      let ware = null
      if (this.store.scannedSite.barcode || this.store.scannedSite.barcodeOfsite) {
        if (this.store.internalMoveWares.wares !== undefined) {
          this.barcodeType = response.barcodetype;
          // Поиск товара среди тех, что есть на паллете.
          ware = this.store.internalMoveWares.wares.find(w => w.data.waresCode === response.data.code);
        }

        // Поиск товара среди товаров которых нет на паллете.
        const alienWare = this.store.alienWares.find(w => w.data.waresCode === response.data.code);

        const localScannedWare = this.scannedWare = {
          waresCode: response.data.code,
          waresName: response.data.name,
          unitRatio: response.data.unit.ratio,
          unitName: response.data.unit.name,
          weightbarcode: response.data.weightbarcode,
          site: null,
          quantityData: [{
            quantity: 0,
            quantitySource: 0,
            bestbeforedate: null
          }]
        };

        if (ware) {
          this.scannedWare = ware.data;
          this.scannedWare.unitRatio = response.data.unit.ratio;
        } else if (!ware && !alienWare) {
          this.scannedWare = localScannedWare
          this.store.alienWares.unshift({ data: this.scannedWare, collapse: false });
        } else {
          this.scannedWare = alienWare.data
        }
        if (this.store.scanMode === 'nonFlow') {
          this.filterWares(response.data.code)
          this.calc.showModal(
            response.data,
            this.scannedWare.quantityData.reduce((acc, w) => acc + w.quantity, 0));
        } else {

          if (response.data.weightbarcode && response.barcode.length === 13 || !response.data.weightbarcode) {
            this.rbs.setDownloadScreen();
            this.filterWares(response.data.code)
            return this.api.PutRowOnMovingPallet({
              userid: this.commonApi.getUserId(),
              type: 'INTERNALMOVEWARES',
              guid: this.store.internalMoveWares.guid,
              setMode: false,
              waresCode: response.data.code,
              quantity: response.data.quantity,
              unitName: response.data.unit.name,
              unitRatio: response.data.unit.ratio,
              palletbarcode: this.store.palletCodeSelection()
            })
              .pipe(
                tap(res0 => {
                  ware ?
                    this.store.updateWare(res0.data.waresSet.find(w => w.waresCode === response.data.code)) :
                    this.store.updateAlienWares(res0.data.waresSet.find(w => w.waresCode === response.data.code));
                  this.store.updateAllWares()

                  this.store.allWares.sort(
                    (a, b) => this.store.moveToFirst(a, b, this.scannedWare.waresCode));
                  this.rbs.finalScreen();
                },
                  error => {
                    this.rbs.finalScreen();
                    this.sms.systemErrorMessage = error.message || error.mes || error;
                  }
                )
              )
          } else {
            throw new Error('При поточном счете нельзя сканировать короткий ШК')
          }
        }
      } else {
        throw new Error('Перед сканированием товара, отсканируйте паллет/место');
      }
    } else {
      throw new Error('Работа с местом невозможна. Способ хранения места не определен. Обратитесь к СА ГМ');
    }
    return of(response);
  }

  updatePalletWaresList(response) {
    this.store.clearAlienWares();

    this.store.flag = 'PALLET';
    this.store.scannedSite.sitecode = response.site.sitecode;
    this.store.scannedSite.barcode = response.barcode;
    this.barcodeType = response.barcodetype;
    this.store.tableTitle = 'Товары на паллете:';
    return this.api.GetPallet(this.store.palletCodeSelection())
      .pipe(
        switchMap(res => this.groupPalletWares(res.waresSet, res.selectedMp.code)),
        switchMap(() => this.groupWares(this.store.palletCodeSelection()))
      )
  }

  updateSiteWaresList(response) {
    this.store.clearAlienWares();

    if (response.data.form === 'STORAGE' && response.data.storage === 'BOX') {
      this.store.scannedSite.sitecode = 'Кор. хр.';
      this.store.scannedSite.barcode = response.barcode;
      this.store.tableTitle = 'Товары на месте коробочного хранения:';
    } else if (response.data.form === 'SALE' && !response.data.storage) {
      this.store.saveAllWares = this.store.allWares
      this.store.flag = 'SALE';
      this.store.scannedSite.sitecode = 'Место продажи';
      this.store.tableTitle = 'Это место продажи (показаны только перемещенные с него товары)';
      this.barcodeType = response.barcodetype;
      this.store.scannedSite.barcode = response.barcode;
      this.store.scannedSite.barcodeOfsite = '';
      this.filterWares();
      this.store.allWares = [];
    } else {
      throw new Error('Работа с местом невозможна. Способ хранения места не определен. Обратитесь к СА ГМ');
    }

    return this.palletInfoPipe();
  }

  changeOn(scanned: { value: string }): void {
    this.rbs.setDownloadScreen();
    this.desplayPalletLable = false;
    this.barcodeService.identifyBarcode(scanned.value.toUpperCase())
      .pipe(
        filter(res => {
          if (res.error) {
            this.rbs.finalScreen();
            this.sms.systemErrorMessage = res.mes;
            return false
          }
          return true;
        }),
        filter(res => {
          if (res.barcodetype === 'PALLET' || res.barcodetype === 'SITE' || res.barcodetype === 'WARES') {
            return true;
          }
          throw new Error('Отсканируйте штрихкод паллеты, места или товара');
        }),
        switchMap(res => this.updateWaresList(res))
      )
      .subscribe(
        () => {
          this.sortScannedMerucryWare()
          this.rbs.finalScreen();
        },
        error => {
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = error.message || error.mes || error;
        }
      );
  }

  groupWares(palletbarcode: string): Observable<IHttpMoveWares> {
    return this.api.GetRowsOnMovingPallet(this.store.internalMoveWares.guid)
      .pipe(
        tap(
          res => {
            const waresList = this.store.internalMoveWares.wares;
            const onMovingPalletWares = res.data.waresSet;
            const sourcePallet = palletbarcode;

            const warsMap = [...waresList.map(d => d.data), ...onMovingPalletWares].reduce(
              (acc, ware) => {

                const movedWare = onMovingPalletWares
                  .filter((item) => item.waresCode === ware.waresCode)
                  .find((item) => item.palletbarcode === sourcePallet)

                if (waresList.find((item) => item.data.waresCode === ware.waresCode)) {
                  if (!acc[ware.waresCode]) {
                    acc[ware.waresCode] = { data: ware, collapse: false }
                  } else if (ware.palletbarcode === sourcePallet) {
                    acc[ware.waresCode].data.quantityData = ware.quantityData;
                  }
                } else if (movedWare) {
                  // Добавляем в список товар ранее полностью перемещенный с палеты источника.
                  acc[ware.waresCode] = { data: movedWare, collapse: false }
                }
                return acc;

              }, {})
            this.store.internalMoveWares.palletBarCode = res.data.palletBarCode;
            this.store.internalMoveWares.status = res.data.status;
            this.store.internalMoveWares.wares = Object.values(warsMap);
            this.store.updateAllWares();
          }
        )
      )
  }

  totalQuantity(wareSet: IWare) {
    return wareSet.quantityData.reduce((acc, w) => acc + w.quantitySource, 0)
  }

  totalMovedQuantity(wareSet: IWare) {
    return wareSet.quantityData.reduce((acc, w) => acc + w.quantity, 0)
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
        this.delWareQuantity(numCode);
      })
  }

  /**
   * Мето удаления товара из списка перемещения.
   * @param code код удаляемого товара.
   */
  delWareQuantity (code): void {
    this.store.waresOutPallet.forEach((item, index) => {
      if (code === item) {
        this.store.waresOutPallet.splice(index, 1)
      }
        });
    this.store.lastWaresPalet.forEach((item, index) => {
      if (code === item) {
        this.store.lastWaresPalet.splice(index, 1)
      }
    });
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
          // Если добавить товар который изначально не принадлежит данному палету
          // то инфа о товаре будет находиться в this.store.alienWares
          // и чтобы визуально удалить этот товар (исчез со страницы) нужно просто удалить данный массив
          const alienWare = this.store.alienWares.find(w => w.data.waresCode === res.data.code);
          if (alienWare) {
            const index = this.store.alienWares.findIndex(key => key.data.waresCode === res.data.code);
            if (index > -1) {
              this.store.alienWares.splice(index, 1);
            }
          }
          // Участок отвечающий за отображение изменений в реальном времени
          if (!this.store.scannedSite.barcode) {
            this.store.scannedSite.barcode = res.data.palletBarCode;
          }
          return this.api.GetPallet(this.store.palletCodeSelection())
        })
      )
      .subscribe(
        () => {
        },
        error => {
          console.error(error)
          this.sms.systemErrorMessage = error.message || error.mes || error;
        }
      );
  }

  changeOnCalc(event) {
    let wareItem = null;
    if (this.store.internalMoveWares.wares !== undefined) {
      wareItem = this.store.internalMoveWares.wares.find((ware) => ware.data.waresCode === this.scannedWare.waresCode);
    }

    this.rbs.setDownloadScreen();
    this.api.PutRowOnMovingPallet({
      userid: this.commonApi.getUserId(),
      type: 'INTERNALMOVEWARES',
      guid: this.store.internalMoveWares.guid,
      setMode: this.store.scanMode === 'nonFlow',
      waresCode: this.scannedWare.waresCode,
      quantity: +event.value,
      unitName: this.scannedWare.unitName,
      unitRatio: '1',
      palletbarcode: this.store.palletCodeSelection()
    })
      .subscribe(
        res => {
          const sourcePallet = this.store.palletCodeSelection();
          const findedWares   = res.data.waresSet.find(
            waresItem => waresItem.waresCode === this.scannedWare.waresCode && waresItem.palletbarcode === sourcePallet);
          if (wareItem) {
            this.store.updateWare(findedWares);
            this.store.updateWareSet(findedWares);
          } else {
            this.store.updateAlienWares(findedWares);
          }
          this.store.updateAllWares()
          this.store.allWares.sort((a, b) => this.store.moveToFirst(a, b, this.scannedWare.waresCode))
          this.rbs.finalScreen();
        },
        error => {
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = error.message || error.mes || error;
        }
      )

  }

  markRow(ware: IWare): string {
    const quantitySource = ware.quantityData.reduce((acc, w) => acc + w.quantitySource, 0);
    const quantity = ware.quantityData.reduce((acc, w) => acc + w.quantity, 0);

    let rowStyle = '';
    if (quantitySource === 0) {
      rowStyle = 'bg-info';
    } else if (quantitySource !== quantity && quantity !== 0) {
      rowStyle = 'bg-warning text-dark';
    } else if (quantitySource === quantity) {
      rowStyle = 'bg-success';
    }

    return rowStyle;
  }

  existingWare(wareSet): boolean {
    if (!this.store.internalMoveWares.wares)
      return false

    return this.store.internalMoveWares.wares.some(w => w.data.waresCode === wareSet.data.waresCode);
  }

  groupPalletWares(wares: IPalletBarcodeInfoWare[], site: string): Observable<{ data: IWare, collapse: boolean }[]> {
    const map = wares.reduce(
      (acc: { [code: string]: { data: IWare, collapse: boolean } }, ware) => {
        if (!acc[ware.waresCode])
          acc[ware.waresCode] = {
            data: {
              unitName: ware.unitName,
              waresCode: ware.waresCode,
              waresName: ware.waresName,
              weightbarcode: ware.weightbarcode,
              unitRatio: ware.unitRatio,
              site: site,
              quantityData: [{
                quantity: 0,
                quantitySource: ware.quantity,
                bestbeforedate: ware.bestbeforedate
              }]
            },
            collapse: false
          };
        else
          acc[ware.waresCode].data.quantityData.push({
            quantitySource: ware.quantity,
            quantity: 0,
            bestbeforedate: ware.bestbeforedate
          });
        return acc;
      }, {});
    this.store.internalMoveWares.wares = Object.values(map);
    return of(this.store.internalMoveWares.wares);
  }

  /**
   * Поднимает ранее отсканированный товар меркурия вверх списка.
   */
  sortScannedMerucryWare(): void {
    if (this.store.scannedMercuryWare) {
      this.store.allWares.sort((a, b) => this.store.moveToFirst(a, b, this.store.scannedMercuryWare.waresCode))
      this.store.scannedMercuryWare = null
    }
  }

}

