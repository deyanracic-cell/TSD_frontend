import {Component, OnInit, ViewChild} from "@angular/core";
import {SystemMessageService} from "../../../shared/services/system-message.service";
import {StoreService} from "../../services/store.service";
import {ItemChange, Order, OrderWare} from "../../interfaces/editing-order.interface";
import {ApiService} from "../../services/api.service";
import {RequestBlockScreenService} from "../../../shared/services/request-block-screen.service";
import {filter, finalize, map} from "rxjs/operators";
import {ActivatedRoute, Router} from "@angular/router";
import {MatDialog} from "@angular/material/dialog";
import {Observable} from "rxjs";
import {ScanMarkedWareComponent} from "../modals/scan-marked-ware.component";
import {AreYouSureComponent} from "../../../shared/components/are-you-sure/are-you-sure.component";
import {BarcodeService} from "../../../shared/services/barcode.service";
import {BarcodeInfoWareResponse} from "../../../shared/models/api.model";
import {hmsResponseHandler} from "../../../../helpers/hmsHandler";
import {NewBarcodeTypes} from "../../../../models/barcode-types.model";
import {CalculatorService} from "../../../shared/services/calculator.service";
import {openDialogYesNo} from "../../../../helpers/dialogs";

@Component({
  selector: "app-editable-order",
  templateUrl: "./editable-order.component.html",
  styleUrls: ["./editable-order.component.css"]
})
export class EditableOrderComponent implements OnInit {

  @ViewChild(AreYouSureComponent)
  aus: AreYouSureComponent

  private _selectedWareCode: string

  public order: Order;
  public nonEditableItemsCodes: string[];

  constructor(
    private _sms: SystemMessageService,
    private _store: StoreService,
    private _api: ApiService,
    private _rbs: RequestBlockScreenService,
    private _router: Router,
    private _route: ActivatedRoute,
    private _dialog: MatDialog,
    private _barcodeService: BarcodeService,
    private _calculatorService: CalculatorService,
  ) {
  }

  ngOnInit() {
    if (!this._store.editingId) {
      this._router.navigate(['ishopediting'], {relativeTo: this._route.root}).then(() => this._dialog.closeAll())
      return;
    }
    this._rbs.setDownloadScreen();
    this._api.getOrder(this._store.editingId)
      .pipe(
        finalize(() => this._rbs.finalScreen()),
      )
      .subscribe(
        res => this.order = res,
        err => this._sms.systemErrorMessage = err
      )
    this._api.getNonEditableItems()
      .subscribe(
        res => this.nonEditableItemsCodes = res.codes
      )
  }

  public canChangeItemCount(item: OrderWare): boolean {
    return item.quantity > 0 && !this.nonEditableItemsCodes.includes(item.barcode)
  }

  public plusItem(item: OrderWare): void {
    this._changeItemCount(item, 1);
  }

  public minusItem(item: OrderWare): void {
    if (item.weight || item.quantity === 1)
      this.aus.open('Удаление товара', 'Вы уверены, что хотите исключить товар из заказа?', '', '', item, 'Да', 'Нет')
    else
      this._changeItemCount(item, -1)
  }

  public onScan(value: string) {
    this.changeOn({value})
  }

  public changeOn(event: { value: string }) {
    this._rbs.setDownloadScreen();
    this._barcodeService.identifyBarcode(event.value)
      .pipe(
        finalize(() => this._rbs.finalScreen()),
        map(hmsResponseHandler)
      )
      .subscribe(
        res => this._handleIdentifyBarcodeResult(res),
        err => this._sms.systemErrorMessage = err.message
      )
  }

  public handleAreYouSureComponent(event: any) {
    if (event.value) {
      const item = event.item;
      this._changeItemCount(item, -item.quantity)
    }
  }

  public confirmOrderEditing() {
    openDialogYesNo(
      this._dialog,
      'Завершение редактирования',
      `Завершить редактирование заказа ${this.order.number}?`
    )
      .pipe(
        filter(res => !!res)
      )
      .subscribe(
        _ => {
          this._rbs.setDownloadScreen()
          this._api.closeOrderEditing(this._store.editingId)
            .pipe(
              finalize(() => this._rbs.finalScreen()),
            )
            .subscribe(
              () => this._router.navigate(['ishopediting'], {relativeTo: this._route.root}),
              err => this._sms.systemErrorMessage = err
            )
        }
      )
  }

  public cancelOrderEditing() {
    openDialogYesNo(
      this._dialog,
      'Отмена редактирования',
      `Отменить редактирование заказа ${this.order.number}?`
    )
      .pipe(
        filter(res => !!res)
      )
      .subscribe(
        _ => {
          this._rbs.setDownloadScreen()
          this._api.cancelOrderEditing(this._store.editingId)
            .pipe(
              finalize(() => this._rbs.finalScreen()),
            )
            .subscribe(
              () => this._router.navigate(['../'], {relativeTo: this._route}),
              err => this._sms.systemErrorMessage = err
            )
        }
      )
  }

  private _changeItemCount(item: OrderWare, quantity: number): void {
    if (item.marks.length > 0)
      this._scanMarkedWare(item)
        .pipe(
          filter(res => res.data)
        ).subscribe(
        (res) => {
          this._handelChangeItemCount({
            wareCode: item.code,
            quantity: res.data.quantity * (quantity / Math.abs(quantity)),
            mark: res.barcode,
            mark_type: res.data.markedProductionType.code
          });
        }
      )
    else {
      this._selectedWareCode = item.code
      this._calculatorService.open(item).afterClosed()
        .pipe(
          filter(res => res['value'])
        )
        .subscribe(
          res => this._handleCalculation({value: res.value * (quantity / Math.abs(quantity))})
        )
    }
  }

  private _scanMarkedWare(item: OrderWare): Observable<any> {
    return this._dialog.open(
      ScanMarkedWareComponent,
      {
        width: '100%',
        height: '30%',
        maxHeight: '100%',
        maxWidth: '100%',
        data: {
          wareCode: item.code,
          wareName: item.name,
        }
      }
    ).afterClosed()
  }

  private _handleIdentifyBarcodeResult(result: BarcodeInfoWareResponse) {
    if (result.barcodetype === NewBarcodeTypes.wares) {
      if (result.data.markedWare) {
        this._sms.systemErrorMessage = `Товар ${result.data.name} является маркируемым. Отсканируйте код маркировки.`
      } else {
        this._selectedWareCode = result.data.code
        this._calculatorService.open(result.data).afterClosed()
          .pipe(
            filter(res => res['value'])
          )
          .subscribe(
            res => this._handleCalculation(res)
          )
      }
    }

    if (result.barcodetype === NewBarcodeTypes.controlMark) {
      this._handelChangeItemCount({
        wareCode: result.data.code,
        quantity: result.data.quantity,
        mark: result.barcode,
        mark_type: result.data.markedProductionType.code,
      })
    }
  }

  private _handleCalculation(event: { value: number }) {
    this._handelChangeItemCount({wareCode: this._selectedWareCode, quantity: event.value, mark: "", mark_type: ""})
  }

  private _handelChangeItemCount(itemChange: ItemChange): void {
    this._api.addWareToOrder(this._store.editingId, itemChange)
      .subscribe(
        res => this.order = res,
        err => this._sms.systemErrorMessage = err
      )
  }
}
