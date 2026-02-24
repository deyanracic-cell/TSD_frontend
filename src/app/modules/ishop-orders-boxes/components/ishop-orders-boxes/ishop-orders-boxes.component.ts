import {Component, OnInit, TemplateRef, ViewChild} from '@angular/core';
import {IshopOrdersBoxesService} from '../../services/ishop-orders-boxes.service';
import {SystemMessageService} from '../../../shared/services/system-message.service';
import {filter, finalize, switchMap} from 'rxjs/operators';
import {MatDialog, MatDialogRef} from '@angular/material/dialog';
import {RequestBlockScreenService} from '../../../shared/services/request-block-screen.service';

import {ActivatedRoute, Router} from '@angular/router';
import {Order} from '../../models/order.model';
import {OrdersResponse} from '../../models/orders-response.model';
import {MatPaginator} from '@angular/material';
import {getStartOfDay, subtractDays} from 'app/helpers/utils';
import {WindowConfirmComponent} from 'app/modules/shared/components/window-confirm/window-confirm.component';

@Component({
  selector: 'app-ishop-orders-boxes',
  templateUrl: './ishop-orders-boxes.component.html',
  styleUrls: ['./ishop-orders-boxes.component.css']
})
export class IshopOrdersBoxesComponent implements OnInit {

  @ViewChild("paginator") paginator!: MatPaginator;
  pageSize = 10;
  pageCount = 1;
  daysAgo = 3; // количество дней, за которые запрашиваем заказы

  completeOrders: Order[];

  @ViewChild('barcodeDialogTemplate')
  barcodeDialogTemplate: TemplateRef<any>;
  openedDialogRef: MatDialogRef<any>;


  constructor(
    public localService: IshopOrdersBoxesService,
    private systemMessageService: SystemMessageService,
    private dialog: MatDialog,
    private rbs: RequestBlockScreenService,
    private route: ActivatedRoute,
    private router: Router,
  ) {
  }

  ngOnInit() {
    this.getCompleteOrders();
  }

  handlePageChange(_: any): void {
    this.getCompleteOrders()
  }

  private getCompleteOrders(): void {
    const currentPageIndex = this.paginator ? this.paginator.pageIndex : 0

    this.rbs.setDownloadScreen();
    this.localService.getOrdersByStatus(
      "DELIVERY_WAIT,ISSUE_WAIT,DELIVERING,DELIVERED,CANCELED,DONE",
      this.pageSize,
      currentPageIndex * this.pageSize,
      getStartOfDay(subtractDays(new Date(), this.daysAgo)).toISOString())
      .pipe(finalize(() => this.rbs.finalScreen()))
      .subscribe(
        (res: OrdersResponse) => {
          this.completeOrders = res.data.results;
          this.pageCount = res.data.count;
        },
        (err: any) => this.handleError(err)
      )
  }

  openIssueOrderDialog(order: Order): void {
    if (order.status === 'CANCELED' && order.assembled) {
      this.openUnpackOrderDialog(order);
      return
    }

    if (!order || (order.status !== "DELIVERY_WAIT" && order.status !== "ISSUE_WAIT")) {
      return;
    }

    this.openedDialogRef = this.dialog.open(this.barcodeDialogTemplate, {
      data: {order},
      width: '95vh',
    });

    this.openedDialogRef.afterClosed()
      .pipe(
        filter((answer) => !!answer),
        switchMap(_ => this.localService.issueOrder(order)),
      )
      .subscribe(
        _ => this.getCompleteOrders(),
        err => this.handleError(err),
      );
  }

  openUnpackOrderDialog(order: Order): void {
    if (order.status !== 'CANCELED' || !order.assembled) {
      return;
    }


    this.dialog.open(WindowConfirmComponent, {
      data: {
        message: `Расформировать заказ?`,
        submit: 'Расформировать',
        cancel: 'Отмена'
      },
      panelClass: 'custom-dialog-container',
    })
      .afterClosed()
      .pipe(
        filter(ans => !!ans),
        switchMap(_ => this.localService.unpackOrder(order)),
      )
      .subscribe(
        _ => this.getCompleteOrders(),
        err => this.handleError(err)
      )


  }


  private handleError(message, type: 'warn' | 'info' | 'success' = 'warn'): void {
    this.rbs.finalScreen();
    switch (type) {
      case 'success':
        this.systemMessageService.systemSuccessMessage = message;
        break;
      default:
        this.systemMessageService.systemErrorMessage = message;
    }
  }

  makeCheque(order: Order): void {
    this.rbs.setDownloadScreen()
    this.localService.createCheque(order.id)
      .pipe(
        finalize(() => this.rbs.finalScreen())
      )
      .subscribe({
        next: res => this.updateOrder(res.data),
        error: err => this.handleError(err)
      })
  }

  back(): void {
    this.router.navigate(['menu'])
  }

  /**
   * Обновит данные заказа в списке, без медленного запроса актуального списка на сервере.
   */
  private updateOrder(order: Order): void {
    if (!this.completeOrders) return

    const idx = this.completeOrders.findIndex(item => item.orderID === order.orderID)
    if (idx < 0) return

    this.completeOrders[idx] = order
    this.openedDialogRef.close()
    this.openIssueOrderDialog(order)
  }

  isEmptyCheque(order): boolean {
    if (order && order.cashboxDoc) {
      return !order.cashboxDoc.id;
    }

    return !order
      || !order.cheque
      || ['', 'None', 'QAZ', 'QAZNone'].includes(order.cheque)
  }

  isKomtetOrder(order: Order): boolean {
    return (order && order.cashboxDoc && order.cashboxDoc.type === 'komtet')
  }

  getKomtetOrderId(order): string {
    if (!this.isKomtetOrder(order)) {
      return ''
    }

    return order.cashboxDoc.id
  }

  getOrderChequeId(order): string {
    if (!order || !order.cashboxDoc) {
      return '';
    }

    return order.cashboxDoc.id;
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'CANCELED':
        return 'hsl(0, 70%, 50%)'; // красный
      case 'DONE':
        return 'green';
      case 'DELIVERED':
        return 'green';
      case 'DELIVERING':
        return 'hsl(120, 70%, 60%)'; // светло-зеленый
      default:
        return '';
    }
  }

  getButtonTitle(order: Order): string {

    if (order.status === 'CANCELED' && order.assembled) {
      return 'Расформировать'
    }

    if (order.editing)
      return 'Редактируется'


    switch (order.status) {
      case 'CANCELED':
        return 'Отменен';
      case 'DONE':
        return 'Выполнен';
      case 'DELIVERED':
        return "Доставлен"
      case 'DELIVERING':
        return 'Доставляется';
      default:
        return "Выдать";
    }

  }

}
