import {Component, OnInit, ViewChild} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {EditingOrderResponse, OrderForEditing} from '../../interfaces/editing-order.interface';
import {ApiService} from "../../services/api.service";
import {filter, finalize} from 'rxjs/operators';
import {RequestBlockScreenService} from 'app/modules/shared/services/request-block-screen.service';
import {SystemMessageService} from 'app/modules/shared/services/system-message.service';
import {MatDialog, MatPaginator} from '@angular/material';
import {openDialogYesNo} from 'app/helpers/dialogs';
import {StoreService} from '../../services/store.service';


@Component({
  selector: 'app-ishop-available-orders-to-editing',
  templateUrl: './available-orders.component.html',
  styleUrls: ['./available-orders.component.css']
})
export class AvailableOrdersComponent implements OnInit {

  @ViewChild(MatPaginator) private _paginator: MatPaginator;
  public pageSize = 6;
  public pageCount = 1;

  public orders: OrderForEditing[];

  constructor(
    public dialog: MatDialog,
    private _router: Router,
    private _activatedRouter: ActivatedRoute,
    private _rbs: RequestBlockScreenService,
    private _sms: SystemMessageService,
    private _api: ApiService,
    private _store: StoreService,
  ) {
  }

  ngOnInit() {
    this._loadActiveEditing()
  }

  public handlePageChange(_: any): void {
    this._loadEditableOrders()
  }

  private _loadEditableOrders() {
    const currentPageIndex = this._paginator ? this._paginator.pageIndex : 0
    this._rbs.setDownloadScreen();
    this._api.getEditingOrders(this.pageSize, this.pageSize * currentPageIndex)
      .pipe(
        finalize(() => this._rbs.finalScreen()),
      )
      .subscribe(
        (res: EditingOrderResponse) => {
          this.orders = res.results
          this.pageCount = res.count
        },
        err => this._sms.systemErrorMessage = err
      )
  }

  public selectOrder(order: OrderForEditing) {
    openDialogYesNo(this.dialog, 'Взять заказ для изменения?', `Вы выбрали заказ №${order.number}. Продолжить?`)
      .pipe(filter(answer => !!answer))
      .subscribe(_ => {
        this._openOrder(order.orderId)
      });
  }

  private _openOrder(order_id: string) {
    this._api.startEditingOrder(order_id)
      .subscribe(
        (res) => {
          this._store.orderId = res.orderId;
          this._store.editingId = res.id;
          this._router.navigate(['editable-order'], {relativeTo: this._activatedRouter})
        },
        (err) => this._sms.systemErrorMessage = err
      )
  }

  private _loadActiveEditing() {
    this._rbs.setDownloadScreen();
    this._api.getActiveEditing()
      .pipe(
        finalize(() => this._rbs.finalScreen()),
      )
      .subscribe(
        (res) => this._openOrder(res.orderId),
        (_) => this._loadEditableOrders()
      )
  }
}
