import { Component, OnInit } from '@angular/core';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material';
import { ComponentHandlers } from '../../../../helpers/handlers';
import { finalize, switchMap, takeUntil, tap } from 'rxjs/operators';
import { RequestBlockScreenService } from "../../../shared/services/request-block-screen.service";
import { IShopStoreService } from '../../services/ishop-store.service';
import { IShopApiService } from '../../services/ishop-api.service';
import { PickingResponse } from '../../interfaces/picking.interface';
import { AvailableOrder, AvailableOrdersResponse } from '../../interfaces/available-order';
import { SelectedOrder } from '../../interfaces/selected-order.interface';
import { PickingOrdersBoxCreateRequest } from '../../interfaces/create-picking-request.interface';
import { scrollTop } from 'app/helpers/utils';
import { openDialogYesNo } from 'app/helpers/dialogs';
import { Observable, Subscription, interval } from 'rxjs';
import { playNotification } from 'app/helpers/audio';
import { Subject } from 'rxjs';
import { OnDestroy } from '@angular/core';

@ComponentHandlers()
@Component({
  selector: 'app-ishop-orders-collecting',
  templateUrl: './ishop-orders-collecting.component.html',
  styleUrls: ['./ishop-orders-collecting.component.css']
})
export class IshopOrdersCollectingComponent implements OnInit, OnDestroy {

  handleMessage: MessageHandler;

  header: string;
  navigate = true;
  selectedAvaibaleOrder: AvailableOrder;

  selectedOrders: SelectedOrder[] = [];

  private destroy$ = new Subject<void>();
  private poolingNewOrders$: Observable<AvailableOrdersResponse> = interval(120000).pipe(
    takeUntil(this.destroy$),
    switchMap(() => this.api.getAvailableOrders()),
  );

  constructor(
    public dialog: MatDialog,
    public store: IShopStoreService,
    private api: IShopApiService,
    private sms: SystemMessageService,
    private router: Router,
    private route: ActivatedRoute,
    private rbs: RequestBlockScreenService,
  ) {
  }

  ngOnInit() {
    scrollTop();
    this.sms.clearMessages();
    this.setNull();
    this.loadActivePicking();

    this.poolingNewOrders$.subscribe(
      (res) => this.newOrdersNotification(res.data.orders),
      (err) => console.error(err)
    )
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private newOrdersNotification(orders: AvailableOrder[]): void {
    const newOrders = orders.filter(order => !this.store.availableOrders.some(availableOrder => availableOrder.ID === order.ID))
    this.store.availableOrders = orders
    if (newOrders.length > 0) {
      playNotification();
    }
  }

  loadActivePicking(): void {
    this.rbs.setDownloadScreen();
    this.api.getActivePicking()
      .pipe(
        finalize(() => this.rbs.finalScreen())
      )
      .subscribe(
        (res) => this.handleLoadActivePicking(res),
        (err) => this.getAvailableOrders()
      );
  }

  private handleLoadActivePicking(res: PickingResponse) {
    this.store.picking = res.data;

    if (this.store.picking) {
      this.router.navigate(['collection-routing'], {
        relativeTo: this.route.parent,
        queryParams: {
          pickZones: true,
        },
      });
    }

    this.store.availableOrders = [];
    this.getAvailableOrders();
  }

  setNull(): void {
    this.selectedAvaibaleOrder = null;
    this.header = 'Отсканируйте заказ';
  }

  cancelOrder(orderId: string): void {
    openDialogYesNo(this.dialog, 'Отменить заказ?', `Заказ будет отменен и пропадет из списка отборки.`)
      .subscribe(
        (answer) => {
          if (!answer) return

          this.setNull()
          this.rbs.setDownloadScreen()
          this.api.cancelOrder(orderId)
            .pipe(
              finalize( () => this.rbs.finalScreen())
            )
            .subscribe(
              (res) => this.getAvailableOrders(),
              (err) => this.handleMessage(err)
            )

        }
      )
  }

  private getAvailableOrders(): void {
    this.rbs.setDownloadScreen();
    this.api.getAvailableOrders()
      .pipe(
        finalize( () => this.rbs.finalScreen())
      )
      .subscribe(
        (res) => this.store.availableOrders = res.data.orders,
        (err: any) => this.handleMessage(err)
      );
  }

  pickAvailableOrder(order: Object): void {
    if (!order['available']) {
      return;
    }

    if (this.isOrderIdInSelectedOrders(order['ID'])) {
      this.selectedOrders = this.selectedOrders.filter(item => item.id !== order['ID']);
      this.selectedAvaibaleOrder = null;
      return;
    }

    if (this.selectedOrders.length > 0) {
      this.selectedOrders = [];
    }

    this.selectedAvaibaleOrder = this.store.availableOrders.find(o => o.ID === order['ID']);

    const boxBarcode = this.generateBoxBarcode(order['NUMBER']);
    this.selectedOrders.push({
      id: order['ID'],
      number: order['NUMBER'],
      boxBarcode: boxBarcode,
      quantity: order['QUANTITY'],
      timeSlot: order['timeSlot']
    });

    this.getAvailableOrders();
  }

  private generateBoxBarcode(orderNumber: string): string {
    return orderNumber;
  }

  handleInput(event): void {
    if (!event['value']) {
      return;
    }

    if (!this.selectedAvaibaleOrder) {
      const value = event.value.replace(/\D/g,'')
      this.selectedAvaibaleOrder = this.store.availableOrders.find(order => order.NUMBER.replace(/\D/g,'') === value);
      this.header = 'Отсканируйте коробку';
      return;
    }

    if (this.isOrderIdInSelectedOrders(this.selectedAvaibaleOrder.ID)) {
      this.setNull();
      return;
    }

    if (this.selectedOrders.length > 0) {
      // TODO: добавить предупреждение, что можно добавить только один заказ.
      return;
    }

    const boxBarcode = event.value;
    this.selectedOrders.push({
      id: this.selectedAvaibaleOrder.ID,
      number: this.selectedAvaibaleOrder.NUMBER,
      boxBarcode: boxBarcode,
      quantity: this.selectedAvaibaleOrder.QUANTITY,
      timeSlot: this.selectedAvaibaleOrder.timeSlot
    });

    this.setNull();
    this.getAvailableOrders();
  }

  onScan(value) {
    this.handleInput({value});
  }

  removeSelectedOrder(order: SelectedOrder): void {
    this.selectedOrders = this.selectedOrders.filter(item => item.id !== order.id);
  }

  startCollecting(): void {
    if (this.selectedOrders.length === 0) {
      return;
    }

    const ordersWithBox = this.selectedOrders.map(
      order => ({
        id: order.id,
        box_barcode: order.boxBarcode
      } as PickingOrdersBoxCreateRequest));

    this.rbs.setDownloadScreen();
    this.api.createPicking(ordersWithBox)
      .pipe(finalize( () => this.rbs.finalScreen()))
      .subscribe(
        res => this.loadActivePicking(),
        err => this.handleMessage(err)
      )
  }

  pickedOrder(order: AvailableOrder): boolean {
    return this.store.availableOrders.some(o => o.ID === order.ID);
  }

  private isOrderIdInSelectedOrders(orderId: string): boolean {
    return Boolean(this.selectedOrders.find(order => order.id === orderId))
  }
}
