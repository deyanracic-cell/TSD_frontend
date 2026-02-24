import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { IshopOrdersPreparingService } from '../../services/ishop-orders-preparing.service';
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';
import { ComponentHandlers } from '../../../../helpers/handlers';
import { filter, finalize, switchMap, tap } from 'rxjs/operators';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { PreparingOrder } from '../../models/order.model';
import { OrderBox } from '../../models/order-box.model';

@ComponentHandlers()
@Component({
  selector: 'app-ishop-orders-preparing',
  templateUrl: './ishop-orders-preparing.component.html',
  styleUrls: ['./ishop-orders-preparing.component.scss']
})
export class IshopOrdersPreparingComponent implements OnInit {

  @ViewChild('orderPrepareTemplate')
  orderPrepareTemplate: TemplateRef<any>;

  private handleMessage: MessageHandler;
  orders: PreparingOrder[];
  orderDialog: {
    order?: PreparingOrder,
    dialog?: MatDialogRef<boolean>,
    boxes?: {[barcode: string]: boolean},
    completed?: boolean,
  };
  boxesClass = (box: OrderBox) => ({
    'custom-mat-background-accent': this.orderDialog.boxes[box.barcode]
  });

  constructor(
    private service: IshopOrdersPreparingService,
    private rbs: RequestBlockScreenService,
    private dialog: MatDialog,
  ) { }

  ngOnInit() {
    this.getPreparedOrders();
  }

  onScan(value) {
    this.changeOn({value});
  }

  changeOn(event) {
    const eventValue = event['value'];

    if (eventValue) {
      if (!this.orderDialog) {
        this.orderDialog = {boxes: {}, completed: false};
        this.orderDialog.order = this.orders.find(order => order.number.toString() === eventValue);
        if (this.orderDialog.order) {
          this.showDialog();
        } else {
          this.handleMessage('Отсутсвует заказ');
          delete this.orderDialog;
        }
      } else {
        if (this.orderDialog.boxes[eventValue]) {
          this.handleMessage('Коробка уже просканирована');
        } else {
          const box = this.orderDialog.order.boxes.some(item => item.barcode === eventValue);
          if (!box) {
            this.handleMessage('В заказе отсутствует такая коробка');
          } else {
            this.orderDialog.boxes[eventValue] = true;
          }
        }
        if (!this.orderDialog.order.boxes.some(box => !this.orderDialog.boxes[box.barcode])) {
          this.orderDialog.completed = true;
        }
      }
    }
  }

  private showDialog(): void {
    this.orderDialog.dialog = this.dialog.open(this.orderPrepareTemplate, {data: {order: this.orderDialog.order}});
    this.orderDialog.dialog.afterClosed()
      .pipe(
        finalize(() => delete this.orderDialog),
        filter(ans => !!ans),
        switchMap(() => {
          this.rbs.setDownloadScreen();
          return this.service.prepareOrder(this.orderDialog.order.id);
        }),
        finalize(() => this.rbs.finalScreen()),
        tap(() => this.getPreparedOrders()),
      )
      .subscribe(
        res => this.getPreparedOrders(),
        err => this.handleMessage(err),
      )
  }

  getOrderByBarcode(barcode: string): any {
    // this.orders.find(order => order)
  }

  getPreparedOrders() {
    this.rbs.setDownloadScreen();
    this.service.getPreparedOrders().pipe(
      finalize(() => this.rbs.finalScreen()),
    ).subscribe(
      data => this.orders = data['orders'],
      err => this.handleMessage(err),
    );
  }

}
