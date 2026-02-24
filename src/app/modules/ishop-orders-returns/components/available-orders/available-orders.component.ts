import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {ReturnableOrder} from '../../interfaces/returnable-order.interface';
import {ApiService} from '../../services/api.service';
import {filter, finalize, map, tap} from 'rxjs/operators';
import {RequestBlockScreenService} from 'app/modules/shared/services/request-block-screen.service';
import {SystemMessageService} from 'app/modules/shared/services/system-message.service';
import {MatDialog} from '@angular/material';
import {openDialogYesNo} from 'app/helpers/dialogs';
import {StoreService} from '../../services/store.service';
import {OrderReturn} from '../../interfaces/order-return.interface';
import {getOrderReturnStatusTitle, OrderReturnStatus} from '../../interfaces/order-return-status.enum';


@Component({
  selector: 'app-ishop-or-available-orders',
  templateUrl: './available-orders.component.html',
  styleUrls: ['./available-orders.component.css']
})
export class AvailableOrdersComponent implements OnInit {
  orders: ReturnableOrder[] = []


  constructor(
    public dialog: MatDialog,
    private router: Router,
    private activatedRouter: ActivatedRoute,
    private rbs: RequestBlockScreenService,
    private sms: SystemMessageService,
    private api: ApiService,
    private store: StoreService,
  ) { }

  ngOnInit() {
    this.loadReturnableOrders()

    this.api.getNonReturnableItems().pipe(
      tap(res => this.store.nonReturnableItemsCode = res.codes)
    ).subscribe()
  }

  private loadReturnableOrders() {
    this.rbs.setDownloadScreen();
    this.api.getReturnableOrders()
      .pipe(
        map(res => res.results),
        finalize(() => this.rbs.finalScreen()),
      )
      .subscribe(
        res => this.orders = res,
        err => this.sms.systemErrorMessage = err
      )
  }

  public selectOrder(order: ReturnableOrder) {
    if (order.orderReturn) {
      this.rbs.setDownloadScreen()
      this.api.getOrderReturn(order.orderReturn.id)
        .pipe(finalize(() => this.rbs.finalScreen()))
        .subscribe(
          res => this.openOrderReturn(res),
          err => this.sms.systemErrorMessage = err
        )
      return
    }

    openDialogYesNo(this.dialog, 'Взять заказ в работу?', `Вы выбрали заказ №${order.number}. Продолжить?`)
      .pipe(filter(answer => !!answer))
      .subscribe(answer => {
        this.rbs.setDownloadScreen()
        this.api.createOrderReturn(order.id)
          .pipe(
            finalize(() => this.rbs.finalScreen())
          )
          .subscribe(
            res => this.openOrderReturn(res),
            err => this.sms.systemErrorMessage = err
          )
    });
  }

  private openOrderReturn(orderReturn: OrderReturn) {
    this.store.orderReturn = orderReturn;
    this.router.navigate(['order-return'], {relativeTo: this.activatedRouter})
  }

  public getTimeZone() {
    return Intl.DateTimeFormat().resolvedOptions().timeZone
  }

  getStatusTitle(status: OrderReturnStatus): string {
    return getOrderReturnStatusTitle(status);
  }

  getRowColorClass(order: ReturnableOrder): string {
    if (order.returnStatus === OrderReturnStatus.PROCESSING) {
      return 'bg-info';
    } else if (order.returnStatus === OrderReturnStatus.ERROR) {
      return 'bg-danger';
    } else if (order.returnStatus === OrderReturnStatus.DONE) {
      return 'bg-success';
    } else if (order.returnStatus === OrderReturnStatus.PAYMENT_PROCESSING) {
      return 'bg-warning'
    }
  }
}
