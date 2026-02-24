import { Component, OnInit, ViewChild, Inject } from '@angular/core';
import { ProductionMercuryService } from '../../services/production-mercury.service';
import { Router, ActivatedRoute } from '@angular/router';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { NewBarcodeTypes } from '../../../../models/barcode-types.model';
import { AreYouSureComponent } from '../../../shared/components/are-you-sure/are-you-sure.component';
import {CalcCommonComponent} from '../../../shared/components/calculator/calc-common/calc-common.component';
import {DOCUMENT} from "@angular/common";
import { WindowConfirmComponent } from '../../../shared/components/window-confirm/window-confirm.component';
import {filter, finalize, tap} from "rxjs/operators";
import { MatDialog } from "@angular/material/dialog";
import { ProductionDocumentRow } from '../../interfaces/production-row.interface';
import { hmsResponseHandler } from 'app/helpers/hmsHandler';

@Component({
  selector: 'app-scanner',
  templateUrl: './scanner.component.html',
  styleUrls: ['./scanner.component.css']
})
export class ScannerComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  @ViewChild(CalcCommonComponent)
  commonCalc: CalcCommonComponent;

  @ViewChild(AreYouSureComponent)
  ays: AreYouSureComponent;
  waresList: ProductionDocumentRow[];
  document: Object;
  streamSlideToggle: boolean;
  currentWare: any;
  currentBarcode: any;
  currentQuantity: any;
  flag_num = true;
  flag_remove_ware: boolean;
  ware_quantity: any;
  flowMode: boolean;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private systemMessageService: SystemMessageService,
    private barcodeService: BarcodeService,
    public productionService: ProductionMercuryService,
    private dialog: MatDialog,
    @Inject(DOCUMENT)
    private doc: Document

  ) {
    if (!this.productionService.activeDocument) {
      this.router.navigate(['productionmercury'], { relativeTo: this.route.root });
    }
  }

  ngOnInit() {
    this.streamSlideToggle = false;
    this.systemMessageService.clearMessages();
    this.getWaresList();
  }

  private getWaresList(): void {
    if (this.waresList === undefined || this.flag_remove_ware === true) {
      this.waresList = [];
    }
    this.flag_remove_ware = false;

    this.rbs.setDownloadScreen();
    this.productionService.getDocument()
      .pipe(
        tap(res => { if (res.error) throw new Error(`Ошибка получения данных документа. ${res.mes}`) }),
        finalize(() => this.rbs.finalScreen())
      )
      .subscribe(
        (res: any) => this.handleGetDocument(res),
        (err: any) => this.handleError(err)
      );
  }

  private handleGetDocument(ans: any): void {
    this.waresList = ans.rows;
  }

  onScan(value) {
    this.changeOn({value});
  }

  changeOn(event: any): void {
    this.systemMessageService.clearMessages()
    this.rbs.setDownloadScreen();
    this.barcodeService.identifyBarcode(event.value)
      .pipe(
        finalize(() => this.rbs.finalScreen())
      )
      .subscribe(
        (res: any) => this.handleIdentifyBarcode(res),
        (err: any) => this.handleError(err)
      );
  }

  private handleIdentifyBarcode(ans: any): void {
    if (this.systemMessageService.isError(ans)) {
      this.rbs.finalScreen();
      return;
    }

    if (NewBarcodeTypes.isWares(ans['barcodetype'])) {
      this.handleWaresScan(ans);
      return;
    }

    if (NewBarcodeTypes.isPallet(ans['barcodetype'])) {
      this.handlePalletScan(ans);
      return;
    }

    this.handleError('Неверный тип штрихкода');
  }

  private handleWaresScan(ans): void {
    const allowedWareClasses = ['Продукция', 'Полуфабрикат', 'Набор']
    if (allowedWareClasses.includes(ans.data.waresClass)) {
      this.currentWare = ans;

      if (this.streamSlideToggle) {
        this.flowMode = true;
        this.addSingleWare(ans);
      } else {
        if (!this.currentWare.data.variableWeight) {
          this.invokeCalculator(ans['data']);
          this.rbs.finalScreen();
        } else {
          this.handleError('Для товара с признаком переменного веса возможно только поточное сканирование!');
        }
      }
    } else {
      this.handleError('Этот товар не является "Продукцией", "Полуфабрикатом" или "Набором"');
    }
  }

  private handlePalletScan(ans): void {
    this.flag_remove_ware = true;
    this.systemMessageService.clearMessages();

    const confirmationHeader = '';
    const confirmationMessage = 'Вы уверены, что переместить товары с палеты?';
    const confirmationBody = ans.barcode;
    const confirmationData = {
      pallet: ans.barcode
    };

    this.ays.open(confirmationHeader, confirmationMessage, confirmationBody, 'addPallet', confirmationData);
  }

  private addSingleWare(data: any): void {
    const ware = data;
    let quantity = this.calculateQuantity(data);

    if (ware && ware.quantity > 0) {
      quantity = ware.quantity;
    }
    this.addLineInDocument(data['barcode'], quantity);
  }

  private calculateQuantity(data: any): number {
    const unitName = data.data.unit.name;
    const isWeightBarcode = data.data.weightbarcode;

    if (isWeightBarcode) {
      return data.data.quantity;
    } else if (unitName !== 'л.' && unitName !== 'шт') {
      return data.data.unit.ratio;
    }

    return 1;
  }

  private addLineInDocument(barcode: string, quantity: number): void {
    this.rbs.setDownloadScreen();
    this.currentBarcode = barcode;
    this.currentQuantity = quantity;
    if (Number(quantity) > 60 && this.streamSlideToggle === false) {
      this.warningLimit(quantity);
      this.rbs.finalScreen();
    } else {
      this.productionService.addOrChangeDocumentLine(barcode, quantity, this.flowMode).subscribe(
        (res: any) => this.handleAddLineInDocumentAnswer(res),
        (err: any) => this.handleError(err)
      );
    }
  }

  private addDocLineForWarning(barcode: string, quantity: number): void {
    this.productionService.addOrChangeDocumentLine(barcode, quantity, this.flowMode).subscribe(
      (res: any) => this.handleAddLineInDocumentAnswer(res),
      (err: any) => this.handleError(err)
    );
  }

  warningLimit(quantity: any): void {
    const dialogRef = this.dialog.open(WindowConfirmComponent, {
      data: {
        message: 'Будет превышен лимит в ' + '60' + ' кг. Продолжить сканирование?',
        submit: 'ОК',
        cancel: 'Отмена'
      }
    })
    dialogRef.afterClosed()
      .pipe(
        filter(res => !!res)
      )
      .subscribe(() => {
        this.addDocLineForWarning(this.currentBarcode, this.currentQuantity);
      })
  }

  private invokeCalculator(wares: any): void {
    const ware = this.currentWare['data'];

    const waresRow = this.getDocumentRow(wares.code, '');
    this.ware_quantity = waresRow ? waresRow.quantity : 0;
    this.flag_num = false;
    this.commonCalc.showModal(ware, this.ware_quantity, true,  this.flag_num);
  }

  changeOnCalc(event: Object): void {
    if (event['value'] > 0) {
      this.systemMessageService.clearMessages();
      this.flowMode = false;
      this.addLineInDocument(this.currentWare['barcode'], event['value']);
    }
  }

  private handleAddLineInDocumentAnswer(ans: any): void {
    if (!this.systemMessageService.isError(ans)) {
      this.systemMessageService.systemSuccessMessage = 'Товар был успешно добавлен';
      this.getWaresList();
    } else {
      this.handleError(ans['mes']);
    }
  }

  tryToRemoveWaresFromDocument(ware: any, pallet: string): void {
    this.flag_remove_ware = true;
    this.systemMessageService.clearMessages();

    const confirmationHeader = '';
    const confirmationMessage = 'Вы уверены, что хотите удалить данную позицию из списка?';
    const confirmationBody = ware.wares.name;
    const confirmationData = {
      ware,
      pallet
    };

    this.ays.open(confirmationHeader, confirmationMessage, confirmationBody, 'removeFromTask', confirmationData);
}

  tryToRemovePalletWaresFromDocument(pallet: string): void {
    this.flag_remove_ware = true;
    this.systemMessageService.clearMessages();

    const confirmationHeader = '';
    const confirmationMessage = 'Вы уверены, что хотите удалить палету?';
    const confirmationBody = pallet;
    const confirmationData = {
      pallet
    };

    this.ays.open(confirmationHeader, confirmationMessage, confirmationBody, 'removePallet', confirmationData);
  }

  tryToCompleteTask() {
    this.systemMessageService.clearMessages();
    this.ays.open('', 'Вы уверены, что хотите завершить задание?', '', 'completeTask');
  }

  handleAreYouSude (event: any): void {
    const value = event.value;
    const modificator = event.modificator;

    if (!value) {
      return;
    }

    if (modificator === 'removeFromTask') {
      const { ware, pallet } = event.item;
      this.removeLineFromDocument(ware, pallet);
      return;
    }

    if (modificator === 'removePallet') {
      this.removePalletFromDocument(event.item.pallet);
      return;
    }

    if (modificator === 'addPallet') {
      this.addPallet(event.item.pallet);
      return;
    }

    if (modificator === 'completeTask') {
      this.completeTask();
      return;
    }
  }

  private removeLineFromDocument(item: any, pallet: string): void {
    this.rbs.setDownloadScreen();
    this.productionService.removeDocumentLine(item['wares']['barcode'], pallet).subscribe(
      (res: any) => this.handleRemoveLineFromDocument(res, item),
      (err: any) => this.handleError(err)
    );
  }

  private handleRemoveLineFromDocument(ans: any, item: any): void {
    if (!ans.error) {
      this.systemMessageService.systemSuccessMessage = 'Позиция ' + item['wares']['name'] + ' была удалена из списка';
      this.getWaresList();
    } else {
      this.handleError(ans.mes);
    }
  }

  private removePalletFromDocument(pallet: string): void {
    this.rbs.setDownloadScreen();
    this.productionService.removePallet(pallet)
      .pipe(
        tap(res => {if (res.error) throw new Error(`Ошибка удаления. ${res.mes}`)})
      )
      .subscribe(
      (res: any) => this.getWaresList(),
      (err: any) => this.handleError(err)
    );
  }

  private addPallet(pallet: string): void {
    this.rbs.setDownloadScreen();
    this.productionService.addPallet(pallet)
      .pipe(
        tap(res => hmsResponseHandler(res)),
        finalize(() => this.rbs.finalScreen()))
      .subscribe(
        res => this.getWaresList(),
        err => this.systemMessageService.systemErrorMessage = err.mes || err.message || err
      )
  }

  private completeTask(): void {
    this.rbs.setDownloadScreen();
    this.productionService.changeDocumentStatus().subscribe(
      (res: any) => this.handleCompleteTask(res),
      (err: any) => this.handleError(err)
    );
  }

  private handleCompleteTask(ans: any): void {
    if (!ans.error) {
      this.systemMessageService.clearMessages();
      this.productionService.clearServiceStorage();
      this.rbs.finalScreen();
      this.router.navigate(['menu'], {relativeTo: this.route.root});
    } else {
      this.handleError(ans.mes);
    }
  }

  private handleError(err: any): void {
    this.systemMessageService.systemErrorMessage = err;
    this.rbs.finalScreen();
    if (err.indexOf('Выполнено') !== -1) {
      this.router.navigate(['menu'], {relativeTo: this.route.root});
    }
  }

  /**
   * Формирует уникальный список палет документа.
   * @returns список палет документа.
   */
  public getDocumentPallets(): string[] {
    return Array.from(new Set(this.waresList.map((ware) => ware.pallet)));
  }

  public getWaresByPallet(pallet: string): ProductionDocumentRow[] {
    return this.waresList.filter(item => item.pallet === pallet);
  }

  public getDocumentRow(wareCode: string, pallet: string): ProductionDocumentRow {
    return this.waresList.filter(item => item.pallet === pallet && item.wares.code === wareCode).pop();
  }

}
