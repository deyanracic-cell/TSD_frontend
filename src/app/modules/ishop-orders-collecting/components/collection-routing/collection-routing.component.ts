import {Component, OnDestroy, OnInit, TemplateRef, ViewChild} from '@angular/core';
import {SystemMessageService} from '../../../shared/services/system-message.service';
import {ActivatedRoute, Router} from '@angular/router';
import {MatDialog} from '@angular/material';
import {CompleteCollectionConfirmComponent} from '../modal/complete-collection-confirm/complete-collection-confirm.component';
import {AreYouSureComponent} from '../../../shared/components/are-you-sure/are-you-sure.component';
import {ComponentHandlers} from '../../../../helpers/handlers';
import {RequestBlockScreenService} from '../../../shared/services/request-block-screen.service';
import {interval, Observable, of, Subject} from 'rxjs';
import {catchError, filter, finalize, map, switchMap, take, takeUntil, tap} from 'rxjs/operators';
import {MatOption} from '@angular/material/core';
import {TaskZonesDialogComponent} from '../modal/task-zones-dialog/task-zones-dialog.component';
import {PickingRouteResponse} from '../../interfaces/route-orders.interface';
import {IShopStoreService} from '../../services/ishop-store.service';
import {IShopApiService} from '../../services/ishop-api.service';
import {Order, OrderStatusResponse} from '../../interfaces/picking.interface';
import {PickingZonesResponse} from '../../interfaces/picking-zone.interface';
import {RouteRack} from '../../interfaces/route-rack.interface';
import {RouteItem} from '../../interfaces/route-item.interface';
import {PickingCompletedOrder} from '../../interfaces/picking-completed-orders';
import {getReplacementMethodDescription} from '../../interfaces/order-replacement-method.enum';
import {ApiBaseResponse} from "../../../shared/models/api.model";
import {OrderStatus} from "../../../ishop-orders-returns/interfaces/order-status.enum";
import {CancelOrderConfirmDialogComponent} from "../modal/cancel-order-confirm-dialog/cancel-order-confirm-dialog.component";
import {MatSnackBar} from '@angular/material/snack-bar';

@ComponentHandlers()
@Component({
  selector: 'app-collection-routing',
  templateUrl: './collection-routing.component.html',
  styleUrls: ['./collection-routing.component.css']
})
export class  CollectionRoutingComponent implements OnInit, OnDestroy {

  @ViewChild(AreYouSureComponent)
  ays: AreYouSureComponent;
  getRoute$ = new Subject<void>()
  close$ = new Subject<void>()
  destroy$ = new Subject<void>()
  closeInterval$ = new Subject<void>()

  @ViewChild('endingOrdersDialog')
  endingOrdersDialog: TemplateRef<any>;

  racks: any;
  handleMessage: MessageHandler;

  constructor(
    private sms: SystemMessageService,
    private router: Router,
    private route: ActivatedRoute,
    public dialog: MatDialog,
    private rbs: RequestBlockScreenService,
    private api: IShopApiService,
    public store: IShopStoreService,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit() {
    if (!this.store.picking) {
      this.router.navigate(['ishopselect'], {relativeTo: this.route.root}).then(() => this.dialog.closeAll());
      return;
    }

    this.getRoute$.pipe(
      takeUntil(this.destroy$),
      switchMap(() => this.getRoute())
    ).subscribe(
      (res: any) => this.handleGetRoute(res),
      (err: any) => this.handleMessage(err)
    );

    this.getRoute$.next();

    this.close$.pipe(
      takeUntil(this.destroy$),
      switchMap(() => this.close()),
      catchError(err => {
        this.handleMessage("Не отобрано ни одного товара. Завершение отборки запрещено")
        return []
      }),
    ).subscribe(
      (res: any) => this.router.navigate(['/ishopselect']).then(),
      (err: any) => this.handleMessage(err)
    );

    console.log(this.store)

    this.getTaskZones().pipe(
      takeUntil(this.destroy$)
    ).subscribe(
      ans => this.handleGetTaskZones(ans),
      err => this.handleMessage(err)
    );

    interval(10000).pipe(
      takeUntil(this.closeInterval$),
      switchMap(() => this.getOrderStatus(this.store.picking.orders[0].id)),
      switchMap(status => {
        if (status.data !== OrderStatus.CANCELED) {
          return of(false)
        }else {
          return of(true)
        }
      }),
      filter(isNeedOpenModal => isNeedOpenModal),
      tap(() => this.openConfirmDialog())
    ).subscribe()
  }

  /**
   * Возвращает маршрут с неотобранными зонами сверху,
   * сохраняя порядок внутри групп.
   */
  get orderedPickingRoute(): RouteItem[] {
    const route = this.store.pickingRoute || [];
    if (!route.length) {
      return route;
    }

    const notCollected: RouteItem[] = [];
    const collected: RouteItem[] = [];

    route.forEach(zone => {
      if (this.store.isRouteItemCollected(zone)) {
        collected.push(zone);
      } else {
        notCollected.push(zone);
      }
    });

    return [...notCollected, ...collected];
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    this.closeInterval$.next()
    this.closeInterval$.complete()
  }

  getTaskZones(): Observable<PickingZonesResponse> {
    return this.api.getPickingZones(this.store.picking.id)
      .pipe(
        tap(() => this.rbs.setDownloadScreen()),
        finalize(() => this.rbs.finalScreen())
      )
  }


  private handleGetTaskZones(ans: PickingZonesResponse): void {
    const zones = (ans && ans.data && ans.data.zones) ? ans.data.zones : [];
    this.store.pickingZones = zones;

    if (!this.isPickZonesRequired()) {
      return;
    }

    if (zones.length === 0) {
      this.getRoute$.next();
      return;
    }

    const zoneIds: any[] = [];
    for (let i = 0; i < zones.length; i++) {
      const z = zones[i];
      const id = z && (z as any).id;
      if (id && zoneIds.indexOf(id) === -1) {
        zoneIds.push(id);
      }
    }

    this.api.postPickingZones(this.store.picking.id, zoneIds)
      .pipe(
        tap(() => this.getRoute$.next()),
        map(res => (res && res.data && res.data.zones) ? res.data.zones : zones)
      )
      .subscribe(
        (updated) => { this.store.pickingZones = updated; },
        (err) => { this.handleMessage(err); }
      );
  }


  private isPickZonesRequired(): boolean {
    return Boolean(this.route.snapshot.queryParamMap.get('pickZones'));
  }

  chooseTaskZones(): void {
    const dialog = this.dialog.open(TaskZonesDialogComponent, {
      data: {taskZones: this.store.pickingZones},
      disableClose: true,
    });
    dialog.afterClosed()
      .pipe(
        take(1),
        switchMap((options: MatOption[]) => {
          if (!options) {
            return of(this.store.pickingZones);
          }
          this.rbs.setDownloadScreen();
          const zonesId = options.map(o => o.value);
          return this.api.postPickingZones(this.store.picking.id, zonesId)
              .pipe(
                tap(() => this.getRoute$.next()),
                map(ans => ans.data.zones)
              );
        })
      ).subscribe(
        zones => this.store.pickingZones = zones,
        error => this.handleMessage(error),
      );
  }

  getRoute(): Observable<PickingRouteResponse> {
    this.rbs.setDownloadScreen();
    return this.api.getPickingRoute(this.store.picking.id)
      .pipe(
        finalize(() => this.rbs.finalScreen())
      )
  }

  getOrderDeliveryTitle(order: Order): string {
    if (!order) {
      return '';
    }
    return (order.selfDelivery) ? 'Самовывоз' : 'Доставка';
  }

  getReplacementMethodTitle(order: Order): string {
    return getReplacementMethodDescription(order.replacementMethod)
  }

  private handleGetRoute(routeResponse: PickingRouteResponse): void {
    this.store.fillRouteData(routeResponse.data)
  }

  collectRack(zone: RouteItem, rack: RouteRack): void {
    if (this.store.isRackCollected(rack)) {
      return;
    }

    this.store.selectedRack = rack;
    this.store.selectedZone = zone;
    this.router.navigate(['collection-rack'], {relativeTo: this.route.parent});
  }

  zoneWaresLeft(zone: RouteItem): void {
    if (this.store.isRouteItemCollected(zone)) {
      return;
    }

    this.store.selectedZone = zone;
    this.store.selectedRack = null;
    this.router.navigate(['collection-rack'], {relativeTo: this.route.parent}).then();
  }

  isZoneCollected(zone): boolean {
    return this.store.isRouteItemCollected(zone);
  }

  isNoSiteCollected(noSite: RouteRack): boolean {
    return this.store.isRackCollected(noSite);
  }

  confirmCollection(): void {
    const completeDialog = this.dialog.open(CompleteCollectionConfirmComponent, {data: this.store.picking});
    completeDialog.afterClosed().pipe(
      filter(ans => !!ans),
      switchMap(ans => this.getPickingCompletedOrders()),
      tap(completedOrders => {
        if (completedOrders && completedOrders.length > 0) {
        }
      }),
    ).subscribe(
      ans => this.close$.next(),
      err => this.handleMessage(err),
    );
  }



  private getPickingCompletedOrders(): Observable<PickingCompletedOrder[]> {
    this.rbs.setDownloadScreen();
    return this.api.getPickingCompletedOrders(this.store.picking.id)
      .pipe(
        map(res => res.data.orders),
        finalize(() => this.rbs.finalScreen()),
      );
  }

  private openOrdersCompleteDialog(completedOrders: PickingCompletedOrder[]) {
    if (!completedOrders.length) {
      return of(true);
    }
    const endingOrdersDialog = this.dialog.open(this.endingOrdersDialog, {
      data: completedOrders,
      maxHeight: '90vh',
      maxWidth: '90vw',
    });
    return endingOrdersDialog.afterClosed();
  }

  public getOrderStatus(orderId: string): Observable<OrderStatusResponse> {
    return this.api.getOrderStatus$(orderId)
  }

  private close(): Observable<ApiBaseResponse> {
    return this.api.closePicking(this.store.picking.id)
      .pipe(
        tap(() => this.rbs.setDownloadScreen()),
        finalize(() => this.rbs.finalScreen())
      )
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

  copyToClipboard(text: string): void {
    if (!text || typeof window === 'undefined') return;

    const clipboardSupported = !(!navigator['clipboard'] || !navigator['clipboard'].writeText);
    const successMessage = `Номер ${text} скопирован`;
    const errorMessage = 'Не удалось скопировать';

    if (clipboardSupported) {
      this.copyWithClipboardAPI(text, successMessage, errorMessage);
    } else {
      this.fallbackCopyToClipboard(text, successMessage, errorMessage);
    }
  }

  private copyWithClipboardAPI(text: string, successMessage: string, errorMessage: string): void {
    window.navigator['clipboard'].writeText(text)
      .then(() => this.snackBar.open(successMessage, 'Закрыть', { duration: 3000, panelClass: ['success-snackbar'] }))
      .catch(err => {
        console.error('Ошибка копирования:', err);
        this.snackBar.open(errorMessage, 'Закрыть', { duration: 3000, panelClass: ['error-snackbar'] });
      });
  }

  private fallbackCopyToClipboard(text: string, successMessage: string, errorMessage: string): void {
    const onCopy = (event: ClipboardEvent): void => {
      if (!event.clipboardData) return;
      event.clipboardData.setData('text/plain', text);
      event.preventDefault();
    };

    try {
      document.addEventListener('copy', onCopy);
      const success = document.execCommand('copy');
      if (!success) {
        throw new Error('Copy command failed');
      }
      this.snackBar.open(successMessage, 'Закрыть', { duration: 3000, panelClass: ['success-snackbar'] });
    } catch (err) {
      console.error('Ошибка fallback-копирования:', err);
      this.snackBar.open(errorMessage, 'Закрыть', { duration: 3000, panelClass: ['error-snackbar'] });
    } finally {
      document.removeEventListener('copy', onCopy);
    }
  }

  getTelHref(phone: string): string | null {
    const normalized = this.normalizePhoneForTel(phone);
    return normalized ? `tel:${normalized}` : null;
  }

  onPhoneClick(event: MouseEvent, phone: string): void {
    if (!this.getTelHref(phone)) {
      event.preventDefault();
      this.snackBar.open('Телефон клиента не указан', 'Закрыть', { duration: 2000, panelClass: ['error-snackbar'] });
    }
  }

  onCopyPhoneClick(event: MouseEvent, phone: string): void {
    event.preventDefault();
    event.stopPropagation();
    this.copyToClipboard(phone);
  }

  private normalizePhoneForTel(phone: string): string | null {
    if (!phone) return null;

    const trimmed = String(phone).trim();
    if (!trimmed) return null;

    let extension: string | null = null;
    const extMatch = trimmed.match(/(?:доб\.?)\s*[:.]?\s*(\d+)/i);
    let mainPart = trimmed;
    if (extMatch) {
      extension = extMatch[1];
      mainPart = trimmed.slice(0, extMatch.index);
    }

    const digits = mainPart.replace(/\D/g, '');
    if (!digits) return null;

    let normalized: string;
    if (mainPart.trim().startsWith('+7')) {
      normalized = `8${digits.slice(1)}`;
    } else {
      normalized = digits;
    }

    if (extension) {
      normalized = `${normalized};,,,${extension}`;
    }

    return normalized;
  }
}
