import {Component, OnDestroy, OnInit} from '@angular/core';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { ActivatedRoute, Router } from '@angular/router';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { WareStatuses } from '../ware-statuses';
import { MatDialog } from '@angular/material';
import { PictureViewComponent } from '../modal/picture-view/picture-view.component';
import { ComponentHandlers, ResponseHandle } from '../../../../helpers/handlers';
import { CalculatorService } from '../../../shared/services/calculator.service';
import { NewBarcodeTypes } from '../../../../models/barcode-types.model';
import {filter, finalize, map, switchMap, take, takeUntil, tap} from 'rxjs/operators';
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';
import { ScanMarkedWareComponent } from '../modal/scan-marked-ware/scan-marked-ware.component';
import { IShopStoreService } from '../../services/ishop-store.service';
import { IShopApiService } from '../../services/ishop-api.service';
import { RouteRackWare } from '../../interfaces/route-rack-ware.interface';
import { BarcodeInfoWareResponse } from 'app/modules/shared/models/api.model';
import { RouteOrderWare } from '../../interfaces/route-order-ware.interface';
import { hmsResponseHandler } from 'app/helpers/hmsHandler';
import { RouterOrderAnalog } from '../../interfaces/router-order-analog.interface';
import { AnalogListComponent } from '../analog-list/analog-list.component';
import {interval, Observable, of, Subject} from "rxjs";
import {OrderStatus} from "../../../ishop-orders-returns/interfaces/order-status.enum";
import {OrderStatusResponse} from "../../interfaces/picking.interface";
import {CancelOrderConfirmDialogComponent} from "../modal/cancel-order-confirm-dialog/cancel-order-confirm-dialog.component";
import { Overlay } from '@angular/cdk/overlay';

const MIN_NEEDED_QUANTITY_FOR_CALCULATOR = 5;

@ComponentHandlers()
@Component({
  selector: 'app-collection-rack',
  templateUrl: './collection-rack.component.html',
  styleUrls: ['./collection-rack.component.css']
})
export class CollectionRackComponent implements OnInit, OnDestroy {

  closeInterval$ = new Subject<void>();

  private handleMessage: MessageHandler;

  replacementMode = false;

  /** Признак отбора товаров зоны, если не установлен, то выполняется отборка по стеллажу. */
  isZone = false;

  /** Флаг сокрытия элемента сканирования ШК, для корректной работы диалога с таким же компонентом в режиме Clipboard. */
  hideFind = false;

  wares: RouteRackWare[]; // отбираемые товары зоны/стеллажа
  pickingWare: RouteRackWare; // выбранный/отсканированный товар
  replaceWare: RouteRackWare; // заменяемый товар

  private _scannedWare: BarcodeInfoWareResponse;


  get scannedWare(): BarcodeInfoWareResponse {
    return this._scannedWare;
  }

  set scannedWare(value: BarcodeInfoWareResponse) {
    this._scannedWare = value;

    const wareCode = value.data.code;
    this.pickingWare = this.wares.find(ware => ware.ware.code === wareCode && ware.ware.order < ware.ware.quantity);
  }

  get placeholder() {
    return this.pickingWare ? 'ШК коробки' : 'ШК товара';
  }

  constructor(
    public store: IShopStoreService,
    private api: IShopApiService,
    private sms: SystemMessageService,
    private router: Router,
    private route: ActivatedRoute,
    private barcodeService: BarcodeService,
    private dialog: MatDialog,
    private calculatorService: CalculatorService,
    private rbs: RequestBlockScreenService,
    private overlay: Overlay,
  ) { }

  ngOnInit() {
    this.sms.clearMessages();
    this.isZone = this.store.selectedZone && !this.store.selectedRack;

    if (!this.store.pickingRoute || (this.isZone && !this.store.selectedZone) || (!this.isZone && !this.store.selectedRack)) {
      this.router.navigate(['collection-routing'], {relativeTo: this.route.parent}).then();
      return;
    }

    this.refreshWares();

    interval(10000).pipe(
      takeUntil(this.closeInterval$),
      switchMap(() => this.getOrderStatus$(this.store.picking.orders[0].id)),
      switchMap(status => {
        if (status.data !== OrderStatus.CANCELED) {
          return of(false)
        }else {
          return of(true)
        }
      }),
      filter(isNeedOpenModal => isNeedOpenModal),
      tap(() => this.openConfirmDialog()),
    ).subscribe()
  }

  ngOnDestroy() {
    this.closeInterval$.next()
    this.closeInterval$.complete()
  }

  refreshWares(): void {
    if (this.isZone) {
      this.wares = this.store.getRouteItemWares(this.store.selectedZone);
      return;
    }

    this.wares = this.store.selectedRack.wares
  }

  setNull(): void {
    this.pickingWare = null;
    this.replaceWare = null;
    this.replacementMode = false;
  }

  handleInput(event): void {
    this.store.lastScannedValue = event.value;
    if (!event['value']) {
      return;
    }

    this.dialog.closeAll();

    this.rbs.setDownloadScreen();
    this.barcodeService.identifyBarcode(event.value)
      .pipe(finalize(() => this.rbs.finalScreen()))
      .pipe(map(hmsResponseHandler))
      .subscribe(
        res => this.handleIdentifyBarcode(res),
        err => this.handleMessage(err)
      );
  }

  onScan(barcode) {
    this.handleInput({value: barcode})
  }

  handleIdentifyBarcode(barcodeResponse: BarcodeInfoWareResponse): void {
    if (barcodeResponse.barcodetype === NewBarcodeTypes.wares) {
      this.scannedWare = barcodeResponse;
      this.pickWare(barcodeResponse);
      return;
    }

    if (barcodeResponse.barcodetype === NewBarcodeTypes.controlMark) {
      this.scannedWare = barcodeResponse;
      this.pickControlMark(barcodeResponse);
      return;
    }

    this.rbs.finalScreen();
    this.handleMessage('Не верный тип штрихкода');
  }

  /**
   * Обработчик сканирования товара.
   * @param barcodeResponse данные товара из barcodeinfo.
   * @returns
   */
  private pickWare(barcodeResponse: BarcodeInfoWareResponse) {
    const minWareBarcodeLen = 7;
    if (barcodeResponse['barcode'].length < minWareBarcodeLen) {
      this.handleMessage('Просканируйте шк товара')
      return
    }

    const wareData = barcodeResponse.data;
    if (this.isMarkedProduct(barcodeResponse)) {
      this.handleMessage('Позиции ' + wareData.name + ' является маркируемым товаром, просканируйте марку товара.');
      return
    }

    if (this.replacementMode) {
      this.pickReplaceWare(barcodeResponse)
      return
    }

    if (!this.pickingWare) {
      this.handleMessage('Позиции ' + wareData.name + ' нет в списке');
      return
    }

    if (wareData.weightbarcode) {
      this.handleCalculation({ value: wareData.quantity });
      return
    }
    const neededQuantity = this.pickingWare.ware.quantity - this.pickingWare.ware.order;
    if (neededQuantity >= MIN_NEEDED_QUANTITY_FOR_CALCULATOR) {
      this.calculatorService.open(wareData, neededQuantity).afterClosed()
        .pipe(filter(result => result['value']))
        .subscribe(
          result => this.handleCalculation(result)
        );
    } else {
      this.handleCalculation({ value: 1 });
    }
  }

  isMarkedProduct(barcodeResponse: BarcodeInfoWareResponse): boolean {
    return (barcodeResponse.data
      && barcodeResponse.data.markedProductionType
      && barcodeResponse.data.markedProductionType.code !== null
      && barcodeResponse.data.markedProductionType.code !== ''
      && !barcodeResponse.data.saleWithoutMark)
  }

  private handleCalculation(event): void {
    const quantity = event.value;

    this.rbs.setDownloadScreen();
    this.api.addPickingWare(
      this.store.picking.id,
      this.pickingWare.id,
      this.getPickingBox(this.pickingWare),
      this.pickingWare.ware.code,
      this.scannedWare.barcode,
      quantity
    ).pipe(
      finalize(() => this.rbs.finalScreen()),
      switchMap(() => this.api.getPicking(this.store.picking.id)),
      tap(res => this.store.picking = res.data),
      switchMap(() => this.api.getPickingRoute(this.store.picking.id))
    ).subscribe(
        res => {
          this.store.fillRouteData(res.data);
          this.pickingWare.ware.order = quantity;
          this.setWareStatus(this.pickingWare.ware);
          this.refreshWares();
        },
        err => this.handleMessage(err)
      );
  }

  /**
   * Запуск процесса замены товара.
   * @param barcodeResponse данные товара из barcodeinfo.
   * @returns
   */
  private pickReplaceWare(barcodeResponse: BarcodeInfoWareResponse): void {
    if (!this.replacementMode) {
      return
    }

    if (!this.replaceWare) {
      this.handleMessage('Не выбран товар для замены');
      return
    }

    if (barcodeResponse.data.code === this.replaceWare.ware.code) {
      this.handleMessage('Недопустимый товар для замены');
      return
    }

    if (barcodeResponse.data.weightbarcode) {
      this.handleCalculationReplace(barcodeResponse.data.quantity);
      return
    }
    const neededQuantity = this.replaceWare.ware.quantity - this.replaceWare.ware.order;
    if (neededQuantity >= MIN_NEEDED_QUANTITY_FOR_CALCULATOR) {
      this.calculatorService.open(barcodeResponse.data, neededQuantity).afterClosed()
      .pipe(filter(result => result['value']))
      .subscribe(
        result => this.handleCalculationReplace(result.value)
      );
    } else {
      this.handleCalculationReplace(1);
    }
  }

  /**
   * Выполняет вызов метода замены товара на аналог, посе ввода кол-ва в калькулятор.
   */
  private handleCalculationReplace(quantity): void {
    this.rbs.setDownloadScreen();
    this.api.addPickingWareReplace(
      this.store.picking.id,
      this.replaceWare.id,
      this.getPickingBox(this.replaceWare),
      this.replaceWare.ware.code,
      this.scannedWare.data.code,
      this.scannedWare.barcode,
      quantity
    ).pipe(
      finalize(() => this.rbs.finalScreen()),
      switchMap(() => this.api.getPicking(this.store.picking.id)),
      tap(res => this.store.picking = res.data),
      switchMap(() => this.api.getPickingRoute(this.store.picking.id))
    ).subscribe(
        res => {
          this.store.fillRouteData(res.data);
          this.replaceWare.ware.order += quantity;
          this.setWareStatus(this.replaceWare.ware);
          this.refreshWares();
        },
        err => this.handleMessage(err)
      );
  }


  private sendControlMark(mark: string, markProductionType: string, quantity: number) {
    this.rbs.setDownloadScreen();
    this.api.addPickingWare(
      this.store.picking.id,
      this.pickingWare.id,
      this.getPickingBox(this.pickingWare),
      this.pickingWare.ware.code,
      this.scannedWare.barcode,
      quantity,
      mark,
      markProductionType,
    ).pipe(
      finalize(() => this.rbs.finalScreen()),
      switchMap(() => this.api.getPicking(this.store.picking.id)),
      tap(res => this.store.picking = res.data),
      switchMap(() => this.api.getPickingRoute(this.store.picking.id))
    ).subscribe(
        res => {
          this.store.fillRouteData(res.data);
          this.pickingWare.ware.order = quantity;
          this.setWareStatus(this.pickingWare.ware);
          this.refreshWares();
        },
        err => this.handleMessage(err)
      );
  }

  private pickControlMark(barcodeResponse: BarcodeInfoWareResponse): void {
    if (!barcodeResponse.data.code) {
      this.handleMessage(`Неизвестная марка (невозможно определить товар).`)
      return
    }

    if (barcodeResponse.data.saleWithoutMark) {
      this.handleMessage(`Это марка товара с признаком "Вывод из оборота без учета КМ", для отборки просканируйте штрихкод товара.`)
      return
    }

    if (this.replacementMode) {
      this.pickReplaceControlMark(barcodeResponse);
      return;
    }

    if (!this.pickingWare ) {
      this.handleMessage(`Позиции  ${barcodeResponse.data.name} нет в списке`);
      return
    }

    if (barcodeResponse.data.weightbarcode) {
      this.openScanMarkeWaredDialog(barcodeResponse);
      return
    }

    const mark = this.store.lastScannedValue;
    const markProductionType = barcodeResponse.data.markedProductionType.code || ''

    this.sendControlMark(mark, markProductionType, 1);
  }

  private pickReplaceControlMark(barcodeResponse: BarcodeInfoWareResponse): void {
    if (!this.replacementMode) {
      return;
    }

    if (!this.replaceWare) {
      this.handleMessage('Не выбран товар для замены');
      return
    }

    const mark = this.store.lastScannedValue;
    const markProductionType = barcodeResponse.data.markedProductionType.code || ''

    this.sendReplaceControlMark(barcodeResponse.data.code, mark, markProductionType, 1);
  }

  private sendReplaceControlMark(wareCode: string, mark: string, markProductionType: string, quantity: number) {
    this.rbs.setDownloadScreen();
    this.api.addPickingWareReplace(
      this.store.picking.id,
      this.replaceWare.id,
      this.getPickingBox(this.replaceWare),
      this.replaceWare.ware.code,
      wareCode,
      "",
      quantity,
      mark,
      markProductionType,
    ).pipe(
      switchMap(() => this.api.getPicking(this.store.picking.id)),
      tap(res => this.store.picking = res.data),
      switchMap(() => this.api.getPickingRoute(this.store.picking.id)),
    ).subscribe(
        res => {
          this.rbs.finalScreen();
          this.store.fillRouteData(res.data);
          this.replaceWare.ware.order = quantity;
          this.setWareStatus(this.replaceWare.ware);
          this.refreshWares();
        },
        err => {
          this.rbs.finalScreen();
          this.handleMessage(err);
        }
      );
  }

  private openScanMarkeWaredDialog(ans: any): void {
    this.hideFind = true;

    const mark = ans.barcode
    const markProductionType = ans.data.markedProductionType.code || ''

    this.dialog.open(
      ScanMarkedWareComponent,
      {
        width: '100%',
        height: '100%',
        maxHeight: '100%',
        maxWidth: '100%',
        data: {
          ware: ans.data,
          barcode: ans.barcode
        }
      }
    ).afterClosed().pipe(
      finalize(() => this.hideFind = false),
      tap((res) => {
        if (!res.data) this.pickingWare = null;
      }),
      filter(res => res.data)
    ).subscribe(
      (res) => this.sendControlMark(mark, markProductionType, res.quantity)
    )
  }


  private getPickingBox(rackWare: RouteRackWare): string {
    if (rackWare.boxes.length > 0) {
      return rackWare.boxes[0].barcode;
    }

    // Берем первую коробку привязанную к заказу отборки, логика НЕ рассчитана на параллельную отборку.
    const ordersBoxes = this.store.picking.orders
      .map(order => order.boxes)
      .reduce((acc, boxes) => acc = [...acc, ...boxes], [])
      .map(box => box.barcode);

    return ordersBoxes.shift();
  }

  private setWareStatus(ware: RouteOrderWare) {
    if (ware.order >= ware.quantity) {
      ware.status = WareStatuses.collected.code;
      return;
    }

    if (ware.order > 0) {
      ware.status = WareStatuses.not_enough.code;
      return;
    }
  }


  back(): void {
    this.router.navigate(['collection-routing'], {relativeTo: this.route.parent}).then();
  }

  wareClick(rackWare: RouteRackWare): void {
    if (!this.replacementMode) {
      this.wareCard(rackWare);
      return;
    }

    // Снять выделение, если кликнули на тот же товар.
    const isSelectedWare = (this.replaceWare && rackWare.ware.code === this.replaceWare.ware.code);
    if (isSelectedWare) {
      this.replaceWare = null;
      return;
    }

    this.replaceWare = rackWare;
  }

  private wareCard(rackWare: RouteRackWare): void {
    const dialog = this.dialog.open(PictureViewComponent, {
      data: rackWare,
      maxHeight: '95vh',
      panelClass: 'picture-view-dialog',
      autoFocus: false,
      scrollStrategy: this.overlay.scrollStrategies.block(),
    });
    dialog.afterClosed()
      .pipe(filter(ans => !!ans))
      .subscribe(ans => {
        this.rbs.setDownloadScreen();
        this.api.resetPickingWare(this.store.picking.id, rackWare.id, rackWare.ware.code)
          .pipe(
            finalize(() => this.rbs.finalScreen()),
            tap(res => this.store.picking = res.data),
            switchMap(() => this.api.getPickingRoute(this.store.picking.id)),
            tap((res) => this.store.fillRouteData(res.data)))
          .subscribe(
            res => this.refreshWares(),
            err => this.handleMessage(err)
          )
      });
  }

  @ResponseHandle()
  private handleReturnWare(ans, ware) {
    ware['ware']['status'] = ans['status'];
    ware['ware']['order'] = ans['ware_order'];
    this.setNull();
    this.rbs.finalScreen();
  }


  public getTableRowClassByWare(rackWare) {
    return {
      'tr-success': rackWare.ware.status === 1 && !this.replacementMode,
      'tr-warning': rackWare.ware.status === 2 && !this.replacementMode,
      'tr-error': rackWare.ware.status === 3 && !this.replacementMode,
      'tr-info': this.replacementMode && this.replaceWare && this.replaceWare['ware']['code'] === rackWare['ware']['code']
    }
  }

  public hasReplacements(rackWare: RouteRackWare): boolean {
    return (rackWare.ware.warePickings.filter(item => item.ware.code !== rackWare.ware.code).length > 0);
  }

  getWareAnalogs(rackWare: RouteRackWare): RouterOrderAnalog[] {
    return rackWare.ware.analogs;
  }

  public openAnalogList(rackWare: RouteRackWare, event: any) {
    event.stopPropagation();

    this.dialog.open(AnalogListComponent, {
      width: '100%',
      height: '100%',
      maxHeight: '100%',
      maxWidth: '100%',
      data: {analogs: rackWare.ware.analogs}
    })
      .afterClosed()
      .subscribe(
        ans => console.log(ans),
        err => console.error(err)
      );
  }

  public getOrderStatus$(orderId: string): Observable<OrderStatusResponse> {
    return this.api.getOrderStatus$(orderId)
  }

  openConfirmDialog() {
    const dialog = this.dialog.open(CancelOrderConfirmDialogComponent, {
      data: {},
      panelClass: 'custom-dialog',
      disableClose: true
    })
    dialog.afterClosed().pipe(
      take(1),
      tap(() => this.router.navigate(['/', "ishopselect"], {relativeTo: this.route.parent}))
    ).subscribe()
  }

}
