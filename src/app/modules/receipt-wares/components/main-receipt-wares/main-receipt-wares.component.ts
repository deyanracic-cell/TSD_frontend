import {Component, OnInit, ViewChild} from "@angular/core";
import {MatDialog} from "@angular/material";
import {ActivatedRoute} from "@angular/router";
import {IHttpWares} from "app/modules/moving-warehouse-workshop/models/wares";
import {PrintPriceTagService} from "app/modules/print-price-tag/services/print-price-tag.service";
import {PrinterModalComponent} from "app/modules/shared/components/printer-modal/printer-modal.component";
import {RequestBlockScreenComponent} from "app/modules/shared/components/request-block-screen/request-block-screen.component";
import {BarcodeService} from "app/modules/shared/services/barcode.service";
import {RestService} from "app/modules/shared/services/rest.service";
import {SystemMessageService} from "app/modules/shared/services/system-message.service";
import * as _ from "lodash";
import {of} from "rxjs";
import {filter, finalize, map, switchMap, tap} from "rxjs/operators";
import {
  IHttpGetWaresOfTask,
  IPalletOfTask,
  IPrintPalletTask,
  IWareOfReceipt,
  IWaresOfConfirmationOrder,
  IWaresPalletOfReceipt,
  WaresPalletrRaws,
} from "../../models/receipt";
import {ApiReceiptService} from "../../services/api-receipt.service";
import {CommonReceiptService} from "../../services/common.service";
import {StorePalletsReceiptService} from "../../store/store-pallets-receipt.service";

import {StoreReceiptService} from "../../store/store-receipt.service";
import {TransitionModalComponent} from "../common/complete-modal/transition-modal.component";
import {openDialogYesNo} from 'app/helpers/dialogs';

@Component({
  selector: 'choice-order-confirmation',
  templateUrl: './main-receipt-wares.component.html',
  styleUrls: ['./main-receipt-wares.component.scss']
})
export class MainReceiptWaresComponent implements OnInit {

  confirmationOrderWithPallets = [];
  palletCollapse = false;
  selectOrderGUID: string
  selectPallet: string
  hasInvalidChars: boolean = false;
  isBarcode: boolean = true;
  isInvalidValue: boolean = false;
  inputValue: string = '';


  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;


  constructor(
    private dialog: MatDialog,
    public store: StoreReceiptService,
    public apiServices: ApiReceiptService,
    private printPriceTagService: PrintPriceTagService,
    private route: ActivatedRoute,
    private sms: SystemMessageService,
    private _rest: RestService,
    public palletsStore: StorePalletsReceiptService,
    private barcodeService: BarcodeService,
    public commonServices: CommonReceiptService
  ) {
  }

  ngOnInit() {
    this.commonServices.redirectIfNoValue(this.store.userTask, './', this.route)
    this.rbs.setDownloadScreen();
    // this.createPallet();
    this.getWaresOfTask();
    this.store.startReceipt = true

  }

  clearStates() {
    this.confirmationOrderWithPallets = null;
    this.palletCollapse = null;

  }

  onScan(value) {
    this.selectWare({value});
  }

  selectWare(code, orderGUID?) {
    this.scan({value: code}, orderGUID)
  }

  getPalletsByOrderConfirmation(orderConfirmationNumber: string): string {
    const orderConfirmation = this.confirmationOrderWithPallets.find((item) => orderConfirmationNumber === item.number)
    if (orderConfirmation)
      return orderConfirmation.palletsCodes
  }

  palletsDistribution(confirmationOrder: IWaresOfConfirmationOrder): string[] {
    let palletСodes = []
    confirmationOrder.wares.map((ware: IWareOfReceipt) => {
      ware.pallets.map((pal: IWaresPalletOfReceipt) => {
        if (!palletСodes.find((item) => item.pallet === pal.pallet))
          palletСodes.push(pal.pallet)
      })
    })

    palletСodes = _.uniqWith(palletСodes);
    return palletСodes
  }

  viewDate(orderConfirmation: IWaresOfConfirmationOrder): boolean {
    if (this.getPalletsByOrderConfirmation(orderConfirmation.number))
      return this.getPalletsByOrderConfirmation(orderConfirmation.number).length <= 1
    else
      return false
  }

  addNewFieldsForWares = (): IWaresOfConfirmationOrder[] => {
    return this.store.waresOfConfirmationOrder.map((confirmationOrder: IWaresOfConfirmationOrder) => {
      confirmationOrder['palletsCodes'] = this.palletsDistribution(confirmationOrder)
      confirmationOrder['collapse'] = false // Добавление поля для возможности выбора из нескольких дат
      confirmationOrder.wares.sort((a, b) => { // Сортировка - принятые вниз
        if (a.receipt >= a.quantity) return b.receipt >= b.quantity ? 0 : 1
        return -1
      })
      return confirmationOrder
    })
  }

  isWaresError(res: IHttpWares) {
    if (res.barcodetype === 'WARES') {
      return true;
    }
    this.rbs.finalScreen();
    throw new Error('Отсканирован неверный тип штрихкода');
  }

  createPallet() {
    this.rbs.setDownloadScreen();
    this.apiServices
      .createPallet(this._rest.auth.id, this.store.userTask.guid)
      .subscribe(
        (res) => {
          const prev_pallet = this.store.palletOfTask;
          this.store.palletOfTask = res;
          this.rbs.finalScreen();
          this.openDialog(prev_pallet)
        },
        (err) => this.flowError(err)
      );
  }

  openDialog(prev_pallet: IPalletOfTask) {
    if (prev_pallet && prev_pallet.barcode !== this.store.viewBarcode()) {
      openDialogYesNo(
        this.dialog,
        "Печать паллеты",
        "Нужно печатать завершенную паллету?"
      )
        .pipe(
          filter(answer => !!answer)
        )
        .subscribe(
          _ => {
            this.printPallet(prev_pallet.barcode)
          },
          err => this.flowError(err)
        )
    }
  }

  printPallet(palletBarcode: string) {
    this.getPrinters()
      .subscribe(
        res => {
          const printPalletInfo: IPrintPalletTask = {
            userid: this._rest.auth.id,
            task: this.store.userTask.guid,
            barcode: palletBarcode,
            printerGuid: res.guid,
          }
          this.rbs.setDownloadScreen();
          this.apiServices.printPallet(printPalletInfo)
            .subscribe(
              _ => this.rbs.finalScreen(),
              err => this.flowError(err)
            )
        },
        error => this.flowError(error)
      )
  }

  flowError(error) {
    this.sms.systemErrorMessage = String(error.mes || error);
    this.rbs.finalScreen();
  }

  addWaresOfConfirmationOrder(res: IHttpGetWaresOfTask) {
    this.store.waresOfConfirmationOrder = res.wares
    this.confirmationOrderWithPallets = this.addNewFieldsForWares();
    this.rbs.finalScreen();
  }

  getWaresOfTask() {
    this.rbs.setDownloadScreen();
    this.apiServices.getWaresOfTask(this._rest.auth.id, this.store.userTask.guid)
      .pipe(
        filter((res) => this.commonServices.isReturnGeneralError(res)),
        tap((res) => this.addWaresOfConfirmationOrder(res))
      )
      .subscribe(
        (res) => {
          this.sortWaresScannedWare();
        },
        (err) => this.flowError(err))
  }


  isExistPalletError(): boolean {
    if (this.store.palletOfTask) {
      return true;
    }
    this.rbs.finalScreen();
    throw new Error('Добавьте паллету');
  }


  redirectToAlcohgolOrWare(res: IHttpWares) {
    if (res.data.alcohol || res.data.markedWare) {
      this.redirectAfterSuccessfulExecution('receipt-wares-alcohol-calculator')
    } else {
      this.redirectAfterSuccessfulExecution('receipt-wares-calculator')
    }
  }

  scan(scanned: { value: string }, orderGUID?: string) {
    this.rbs.setDownloadScreen();
    this.barcodeService.identifyBarcode(scanned.value).pipe(
      filter((res) => this.commonServices.isReturnGeneralError(res)),
      filter((res) => this.isWaresError(res)),
      filter((res) => this.commonServices.isWareExist(res)),
      filter(() => this.isExistPalletError()),
      tap((res) => this.store.wareInfo = res),
      tap((res) => this.addWareOfReceit(res, orderGUID)),
    ).subscribe(
      (res) => this.redirectToAlcohgolOrWare(res),
      (err) => this.flowError(err))
  }


  redirectAfterSuccessfulExecution(path: string) {
    this.clearStates();
    this.rbs.finalScreen();
    this.commonServices.redirect(path, this.route)
  }

  addWareOfReceit(res: IHttpWares, orderGUID: string) {
    this.rbs.setDownloadScreen();
    let ware: IWareOfReceipt;
    if (!orderGUID) {
      this.store.waresOfConfirmationOrder.map(order => {
        order.wares.map(ware => {
          if (ware.ware === res.data.code) {
            orderGUID = order.guid
          }
        })
      })
    }
    this.store.saveSelectGUID = orderGUID
    this.selectOrderGUID = orderGUID
    this.store.waresOfConfirmationOrder.map((confirmationOrder) => {
      if (!ware) {
        ware = confirmationOrder.wares.find((ware) => {
          return ware.ware === res.data.code && confirmationOrder.guid === this.store.getSelectGUID
        })
      }
    })
    this.store.selectedWare = ware
    return res
  }

  sortWares() {
    this.store.waresOfConfirmationOrder.forEach((confirmationOrder: IWaresOfConfirmationOrder) => {
      confirmationOrder.wares.sort((firstWare, secondWare) => {
        const nameFirstWare = firstWare.name.toLowerCase()
        const nameSecondWare = secondWare.name.toLowerCase()

        if (nameFirstWare < nameSecondWare)
          return -1
        if (nameFirstWare > nameSecondWare)
          return 1
        return 0
      })
    })
  }

  sortWaresScannedWare() {
    this.store.waresOfConfirmationOrder.forEach((confirmationOrder: IWaresOfConfirmationOrder) => {
      confirmationOrder.wares.sort((x, y) => {
        if (x.receipt >= x.quantity === y.receipt >= y.quantity) {
          return x.name >= y.name ? 1 : -1
        } else {
          return (x.receipt >= x.quantity) > (y.receipt >= y.quantity) ? 1 : -1
        }
      })
    })
  }

  checkOneDate(wareItem) {
    if (wareItem.raws) {
      return wareItem.raws.length <= 1;
    } else {
      return true;
    }
  }

  saveSelectPalletCode(code: string) {
    this.selectPallet = code
  }

  formReceipt(res) {
    if (res) {
      this.rbs.setDownloadScreen();
      return this.apiServices.changeTaskStatus(this._rest.auth.id, this.store.userTask.guid,
        "DONE", this.store.userTask.printerGuid)
        .pipe(
          filter((res) => this.commonServices.isReturnGeneralError(res)),
          tap((res) => {
            this.store.setInvoiceСonfirmationStringToArray(res.mes)
          })
        )
    }
    return of({})
  }

  openPrintWindow(res) {
    this.rbs.finalScreen()
    const dialogPrint = this.dialog.open(PrinterModalComponent, {
      minWidth: '50vw',
      data: res.printers
    });
    return dialogPrint.afterClosed();
  }

  getPrinters() {
    if (this.store.userTask.printAct) {
      return this.printPriceTagService.GetPrinters().pipe(
        switchMap(resTemplates => this.openPrintWindow(resTemplates)),
        filter((res) => !!res),
        tap((res) => this.store.setPrinterGuidInUserTask(res.guid)),
      )
    }
    this.rbs.finalScreen()
    return of({})
  }

  openDialogToForm() {
    const dialogRef = this.dialog.open(TransitionModalComponent, {
      data: {
        message: "После завершения изменить состав сформированной документа ПН будет не возможно. Сформировать?",
        cancel: "Отмена",
        submit: "Сформировать"
      },
    })
    return dialogRef.afterClosed()
  }

  startToForm() {
    this.rbs.setDownloadScreen();

    this.apiServices.getWaresDiscrepancies(this._rest.auth.id, this.store.userTask.guid)
      .pipe(
        map((res) => res.rows))
      .subscribe(
        (rows) => {
          this.store.discrepanciesRows = []
          if (rows.length > 0) {
            // Есть расхождения приемки, для которых требуется установка причины.
            this.rbs.finalScreen()
            this.store.discrepanciesRows = rows
            this.commonServices.redirect('reasons-discrepancies', this.route);
          } else {
            // Нет данных для установки причин расхождения.
            this.getPrinters().pipe(
              switchMap(() => this.openDialogToForm()),
              filter((res) => !!res),
              switchMap((res) => this.formReceipt(res))
            ).subscribe(
              (res) => this.redirectAfterSuccessfulExecution('finish-receipt'),
              (err) => this.flowError(err)
            )
          }
        },
        (err) => this.flowError(err)
      )
  }

  startDialogForRedirectToConfirmationsOrders(path: string) {
    const dialogRef = this.dialog.open(TransitionModalComponent, {
      data: {
        message: "Вернуться к списку ПЗ?",
        cancel: "Нет",
        submit: "Да"
      },
    })
    dialogRef.afterClosed().subscribe((res) => {
      if (res) {
        this.commonServices.redirect(path, this.route)
      }
    })
  }

  startDialogDeleteWares() {
    return this.dialog.open(TransitionModalComponent, {
      data: {
        message: "Очистить значения принятых товаров?",
        cancel: "Нет",
        submit: "Очистить"
      },
    })
  }

  removeWareHandle(wareItem: WaresPalletrRaws) {
    this.startDialogDeleteWares().afterClosed().subscribe((res) => {
      if (res) {
        this.removeWare(wareItem.ware, this.store.palletOfTask ? this.store.palletOfTask.barcode : "", wareItem.dateOfProduction)
          .pipe(filter((res) => this.commonServices.isReturnGeneralError(res)))
          .subscribe((res) => {
            this.addWaresOfConfirmationOrder(res);
            this.rbs.finalScreen();
          }, (err) => this.flowError(err))
      }
    })
  }

  removeWare(barcode: string, pallet: string, date: string) {
    this.rbs.setDownloadScreen();
    return this.apiServices.deleteWare(this.store.userTask.guid,
      {
        userid: this._rest.auth.id,
        barcode: barcode,
        dateOfProduction: date
      })
  }

  startDialogСancelTask() {
    return this.dialog.open(TransitionModalComponent, {
      data: {
        message: "Отменить задание?",
        cancel: "Нет",
        submit: "Да"
      },
    })
  }

  cancelTask() {
    this.startDialogСancelTask().afterClosed().subscribe((res) => {
      if (res) {
        this.rbs.setDownloadScreen();
        this.apiServices.changeTaskStatus(this._rest.auth.id, this.store.userTask.guid, "CLOSE")
          .pipe(filter((res) => this.commonServices.isReturnGeneralError(res))
          ).subscribe(() => {
            this.rbs.finalScreen();
            this.store.clearStates();
            this.palletsStore.clearPalletsStates()
            this.palletsStore.setCountCheck = 0;
            this.palletsStore.resetCodesTTH = [];
            this.commonServices.redirect('./', this.route)
          },
          (error) => this.flowError(error))
      }
    })
  }

  checkInput(value: string): void {
    const inputElement = event.target as HTMLInputElement; // Приведение типа
    this.inputValue = inputElement.value; // Получение значения
    // Проверяем на наличие недопустимых символов (например, не букв)
    if (/^[a-zA-Zа-яА-Я.,\s-]*$/.test(this.inputValue)) {
      this.hasInvalidChars = true;
      this.isBarcode = false;
    } else {
      // Если нет недопустимых символов, сбрасываем hasInvalidChars
      this.hasInvalidChars = false;
    }
    if (/^(?=.*[a-zA-Zа-яА-Я])(?=.*\d).+$/.test(this.inputValue)) {
      this.isInvalidValue = true;
    } else {
      this.isInvalidValue = false;
    }

    if (/^\d*$/.test(this.inputValue) || this.isInvalidValue) {
      this.isBarcode = true;
    } else {
      // Если строка не состоит только из цифр, сбрасываем isBarcode
      this.isBarcode = false;
    }
  }

  public handelRemoveOrderConformation(orderConformation: IWaresOfConfirmationOrder) {
    openDialogYesNo(this.dialog, 'Удаление ПЗ', `Удалить ПЗ ${orderConformation.number}?`)
      .pipe(filter(res => !!res))
      .subscribe(
        res => {
          this.rbs.setDownloadScreen()
          this.apiServices.deleteConformationOrderOfTask(this._rest.auth.id, this.store.userTask.guid, {
            guid: orderConformation.guid,
            type: orderConformation.type,
          })
            .pipe(finalize(() => this.rbs.finalScreen()))
            .subscribe(
              _ => this.getWaresOfTask(),
              err => this.sms.systemErrorMessage = err.message
            )
        }
      )
  }

}
