import { Component, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { filter, tap } from 'rxjs/operators';
import { CalcCommonComponent } from '../shared/components/calculator/calc-common/calc-common.component';
import { ModalWinComponent } from '../shared/components/modal-window/modal-win.component';
import { RequestBlockScreenComponent } from '../shared/components/request-block-screen/request-block-screen.component';
import { BarcodeService } from '../shared/services/barcode.service';
import { SystemMessageService } from '../shared/services/system-message.service';
import { BarcodeInfoWare, HttpDocumentCatering } from './models/catering';
import { CateringApiService } from './services/catering-api.service';
import { CateringStoreService } from './services/catering-store.service';

@Component({
  selector: 'app-catering',
  templateUrl: './catering.component.html',
  styleUrls: ['./catering.component.css']
})
export class CateringComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent) rbs: RequestBlockScreenComponent;
  @ViewChild(CalcCommonComponent) calc: CalcCommonComponent;

  constructor(
    public store: CateringStoreService,
    private api: CateringApiService,
    private barcodeService: BarcodeService,
    private router: Router,
    private sms: SystemMessageService,
    private dialog: MatDialog
  ) { }

  ngOnInit() {
    this.loadTask()
  }

  loadTask(): void {
    this.rbs.setDownloadScreen()
    this.api.getTask()
      .pipe()
      .subscribe(
        (res) => this.loadDocumentWares(res),
        (err) => this.flowError(err),
        () => this.rbs.finalScreen()
      )
  }

  loadDocumentWares(doc: HttpDocumentCatering): void {
    this.store.document = doc.data
    this.api.getRows(this.store.document.guid)
      .pipe()
      .subscribe(
        (res) => this.store.wares = res.data.wares,
        (err) => this.flowError(err),
        () => this.rbs.finalScreen()
      )
  }


  public back(): void {
    this.openDialogYesNo('Вернутся в меню?', 'Список товаров сохранится, но документ останется открытым.')
      .subscribe(
        (answer) => {
          if (answer === true) this.router.navigate(['menu'])
        }
      )
  }

  public close(): void {
    this.openDialogYesNo('Завершить?', '', '170px')
      .subscribe(
        (answer) => {
          if (answer !== true) return
          this.rbs.setDownloadScreen()
          this.api.closeTask(this.store.document.guid)
            .pipe()
            .subscribe(
              (res) => this.router.navigate(['menu']),
              (err) => this.flowError(err),
              () => this.rbs.finalScreen()
            )
        }
      )
  }

  /**
   * Обрабатывает введенное пользователем значение штрихкода товара.
   * @param event данные события
   * @returns
   */
  public changeOn(event: any): void {
    if (!event.value) return

    this.rbs.setDownloadScreen()
    this.barcodeService.identifyBarcode(event.value)
      .pipe(
        filter((res) => {
          if (res.barcodetype === 'WARES') return true
          throw new Error('Отсканируйте штрихкод товара или введите его код.')
        }),
        filter((res) => {
          if (this.isAllowedWare(res.data)) return true
          throw new Error('Этот товар не является "Продукцией" или "Полуфабрикатом".')
        })
      )
      .subscribe(
        (res) => this.processWare(res.data),
        (err) => this.flowError(err),
        () => this.rbs.finalScreen()
      )
  }

  /**
   * Запускает процесс добавления товара в документ.
   * @param ware данные просканированного товара.
   */
  private processWare(ware: BarcodeInfoWare) {
    this.store.scannedWare = ware

    if (this.store.scanMode === 'nonFlow') {
      this.openCalc(ware)
    } else if (this.store.scanMode === 'flow') {
      let quantity = ware.quantity
      if (ware.unit) quantity *= ware.unit.ratio
      if (ware.pieceWeight) quantity = 1

      this.addWare(this.store.scannedWare, quantity)
    }
  }

  /**
   * Проверяет возможность добавления указанного товара в кейтеринг.
   * @param ware проверяемый товар.
   * @returns {boolean}
   */
  isAllowedWare(ware): boolean {
    return (ware.waresClass === 'Продукция' || ware.waresClass === 'Полуфабрикат')
  }

  private openCalc(ware): void {
    const wareQuantity = this.store.wares
      .filter((item) => item.code === ware.code)
      .reduce((sum, item) => sum + item.quantity, 0)
    this.calc.showModal(ware, wareQuantity)
  }

  /**
   * Удаляет указанный товар из документа кейтеринга.
   * @param wareCode код удаляемой позиции.
   * @param wareName наименование удаляемого товара.
   */
  public delWare(wareCode: string, wareName: string): void {
    this.openDialogYesNo('Удалить товар?', `${wareCode} - ${wareName}`)
      .subscribe(
        (answer) => {
          if (answer !== true) return
          this.rbs.setDownloadScreen()
          this.api.delWare(this.store.document.guid, wareCode)
            .pipe()
            .subscribe(
              (res) => this.store.wares = res.data.wares,
              (err) => this.flowError(err),
              () => this.rbs.finalScreen()
            )
        }
      )
  }

  public onScan(value): void {
    this.changeOn({ value })
  }

  public changeOnCalc(event: any): void {
    // Подтверждение ввода большого количества весового товара в не поточном режиме.
    if (this.store.scanMode === 'nonFlow' && this.store.scannedWare.weightbarcode && event.value > this.store.quantityLimit) {
      this.openDialogYesNo('Подтвердить?', `Будет превышен лимит в ${this.store.quantityLimit} кг.`)
        .pipe()
        .subscribe(
          (answer) => {
            if (answer) this.addWare(this.store.scannedWare, event.value)
          }
        )
      return
    }

    this.addWare(this.store.scannedWare, event.value)
  }

  private addWare(ware: any, quantity: number): void {
    this.rbs.setDownloadScreen()
    this.api.addWare(this.store.document.guid, ware, quantity, (this.store.scanMode === 'flow'))
      .pipe(
        tap(res => {
          if (res.error) throw new Error(res.mes);
        })
      )
      .subscribe(
        (res) => this.store.wares = res.data.wares,
        (err) => this.flowError(err),
        () => this.rbs.finalScreen()
      )
  }

  private flowError(error): void {
    this.sms.systemErrorMessage = String(error.mes || error);
    this.rbs.finalScreen();
  }

  /**
   * Обертка для создания диалога выбора Да/Нет.
   * @param title заголовок диалога.
   * @param content текст диалога.
   * @param height высота элемента диалога.
   * @param width  ширина элемента диалога.
   * @returns {Observable} подписка на завершение диалога.
   */
  private openDialogYesNo(title: string, content: string, height = '220px', width = '400px'): Observable<any> {
    const dialogRef = this.dialog.open(
      ModalWinComponent,
      {
        height: height,
        width: width
      }
    )
    dialogRef.componentInstance.title = title
    dialogRef.componentInstance.content = content
    return dialogRef.afterClosed()
  }

}
