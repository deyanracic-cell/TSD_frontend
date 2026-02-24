import {Component, OnInit, ViewChild} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {RequestBlockScreenService} from 'app/modules/shared/services/request-block-screen.service';
import {SystemMessageService} from 'app/modules/shared/services/system-message.service';
import {ApiService} from '../../services/api.service';
import {StoreService} from '../../services/store.service';
import {filter, finalize, map, switchMap, take, tap} from 'rxjs/operators';
import {OrderReturnItem} from '../../interfaces/order-return.interface';
import {CalcCommonComponent} from 'app/modules/shared/components/calculator/calc-common/calc-common.component';
import {BarcodeService} from 'app/modules/shared/services/barcode.service';
import {hmsResponseHandler} from 'app/helpers/hmsHandler';
import {openDialogYesNo} from 'app/helpers/dialogs';
import {MatDialog} from '@angular/material';
import {ChangeReturnTypeModalComponent} from "../modals/change-return-type-modal/change-return-type-modal.component";
import {ApiCommonService} from "../../../moving/services/api.common.service";
import {MatSlideToggleChange} from "@angular/material/slide-toggle";
import {Subject} from "rxjs";
import {OrderReturnStatus} from "../../interfaces/order-return-status.enum";

@Component({
  selector: 'app-ishop-order-return',
  templateUrl: './order-return.component.html',
  styleUrls: ['./order-return.component.css']
})
export class OrderReturnComponent implements OnInit {

  returnType =
    [
      {
        type: 'virtual',
        showValue: 'Виртуальный возврат'
      },
      {
        type: 'real',
        showValue: 'Реальный'
      }
    ]
  currentReturnType = this.returnType[0]

  selectedItems: OrderReturnItem[] = []
  changeItemCount$ = new Subject<{item: OrderReturnItem, count: number}>();

  user = this.commonApi.getUser()

  @ViewChild(CalcCommonComponent)
  calc: CalcCommonComponent;

  selectedItem: OrderReturnItem;

  constructor(
    public dialog: MatDialog,
    private router: Router,
    private activatedRouter: ActivatedRoute,
    private rbs: RequestBlockScreenService,
    private sms: SystemMessageService,
    private api: ApiService,
    private barcodeService: BarcodeService,
    public store: StoreService,
    private commonApi: ApiCommonService,
  ) {
    if (!this.store.orderReturn) {
      this.router.navigate(['../'], { relativeTo: this.activatedRouter });
    }
  }

  ngOnInit() {
    this.changeItemCount$.pipe(
      switchMap(returnItemChange => this.changeReturnItemCount(returnItemChange.item, returnItemChange.count)),
      tap(data => this.store.orderReturn = data)
    ).subscribe()

    this.selectedItems.push(...(this.store.orderReturn.items.filter(item => item.quantity > 0)))

  }

  openCalc(item: OrderReturnItem) {
    this.selectedItem = item

    this.rbs.setDownloadScreen();
    this.barcodeService.identifyBarcode(item.code)
      .pipe(
        map(hmsResponseHandler),
        finalize(() => this.rbs.finalScreen())
      )
      .subscribe(
        res => this.calc.showModal(res['data'], 0),
        err => this.sms.systemErrorMessage = err
      )
  }

  changeOnCalc(event) {
    if (!event['value']) {
      this.selectedItem = null;
      return
    }

    if (event.value > this.selectedItem.quantitySold) {
      this.sms.systemErrorMessage = `Нельзя вернуть больше чем продано (${this.selectedItem.quantitySold})`;
      this.selectedItem = null;
      return
    }

    this.api.addWareToReturn(this.store.orderReturn, this.selectedItem, event.value)
      .pipe(
        finalize(() => this.rbs.finalScreen())
      )
      .subscribe(
        res => this.store.orderReturn = res,
        err => this.sms.systemErrorMessage = err
      )

    this.selectedItem = null;
  }

  changeReturnItemCount(item: OrderReturnItem, count: number) {
    return this.api.addWareToReturn(this.store.orderReturn, item, count)
  }

  getRowColorClass(item: OrderReturnItem): string {
    if (item.quantity > 0 && item.quantity < item.quantitySold) {
      return 'bg-info';
    }
    if (item.quantity > 0 && item.quantity >= item.quantitySold) {
      return 'bg-success';
    }

    return ""
  }

  getOrderSum(): number {
    return this.store.orderReturn.items
      .reduce((sum, item) => sum + item.amount, 0);
  }

  getOrderTotalQuantity(): number {
    return this.store.orderReturn.items.length;
  }

  cancelOrderReturn() {
    openDialogYesNo(this.dialog, 'Отмена возврата', `Отменить возврата заказа: ${this.store.orderReturn.order.number}?`)
      .pipe(filter(answer => !!answer))
      .subscribe(answer => {
        this.api.cancelOrderReturn(this.store.orderReturn)
          .pipe(
            finalize(() => this.rbs.finalScreen())
          )
          .subscribe(
            res => this.router.navigate(['../'], { relativeTo: this.activatedRouter }),
            err => this.sms.systemErrorMessage = err
          );
    });
  }

  confirmOrderReturn() {
    openDialogYesNo(
      this.dialog,
      'Оформить возврат?',
      `Подтверждаете возврат по заказу: ${this.store.orderReturn.order.number}?`
    )
      .pipe(
        filter(answer => !!answer)
      )
      .subscribe(
        answer => {
          this.rbs.setDownloadScreen();
          this.api.closeOrderReturn(this.store.orderReturn, OrderReturnStatus.PAYMENT_PROCESSING)
            .pipe(
              finalize(() => this.rbs.finalScreen())
            )
            .subscribe(
              res => this.router.navigate(['../'], { relativeTo: this.activatedRouter }),
              err => this.sms.systemErrorMessage = err
            );
        }
      );
  }

  openChangeReturnTypeModal() {
    this.dialog.open(
      ChangeReturnTypeModalComponent,
      {
        disableClose: true,
        data: {returnTypes: this.returnType}
      }
    ).afterClosed().pipe(
      take(1),
      tap(returnType => {
        const currentType = this.returnType.filter(type => type.type === returnType)
        this.currentReturnType = currentType[0]
      })
    ).subscribe()
  }

  selectItem(event: MatSlideToggleChange, itemId: string) {
    if (event.checked) {
      this.selectedItems.push(this.store.orderReturn.items.filter(item => item.id === itemId)[0])
    } else {
      const replacedItem = this.selectedItems.filter(item => item.id === itemId)[0]
      const itemIndex = this.selectedItems.indexOf(replacedItem)
      if (itemIndex > -1) {
        this.selectedItems.splice(itemIndex, 1)
      }
    }
  }

  canChangeItemReturnCount(itemId: string) {
    const returnItem = this.selectedItems.filter(item => item.id === itemId)[0]
    return !returnItem;
  }

  plusItem(item: OrderReturnItem) {
    if (item.quantitySold > item.quantity) {
      this.changeItemCount$.next({item: item, count: item.quantity + 1})
    }
  }

  minusItem(item: OrderReturnItem) {
    if (item.quantity > 0) {
      this.changeItemCount$.next({item: item, count: item.quantity - 1})
    }
  }

  isChecked(item: string): boolean {
    return !!this.selectedItems.filter(returnItem => returnItem.id === item)[0] ||
      !!this.store.orderReturn.items.filter(returnItem => returnItem.quantity > 0 && returnItem.id === item)[0]
  }

  isNonReturnableItem(code: string): boolean {
    return this.store.nonReturnableItemsCode.includes(code);
  }

  isOrderCanReturn(): boolean {
    return this.store.orderReturn.status === OrderReturnStatus.AVAILABLE ||
      this.store.orderReturn.status === OrderReturnStatus.PROCESSING ||
      this.store.orderReturn.status === OrderReturnStatus.PAUSE ||
      this.store.orderReturn.status === OrderReturnStatus.ERROR
  }
}
