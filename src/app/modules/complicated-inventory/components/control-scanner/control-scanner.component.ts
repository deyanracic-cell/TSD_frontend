import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router'

import { ComplicatedInventoryService } from '../../services/complicated-inventory.service'
import { SystemMessageService } from '../../../shared/services/system-message.service'
import { DocumentsService } from '../../../shared/services/documents.service'
import { AreYouSureComponent } from '../../../shared/components/are-you-sure/are-you-sure.component'

import { Wares } from '../../classes/wares'

import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component'

import { CalculatorForPieceComponent } from '../../../shared/components/calculator/modal/for-piece/calculator.component'
import { CalculatorForWeightComponent } from '../../../shared/components/calculator/modal/for-weight/calculator.component'

import { BarcodeService } from '../../../shared/services/barcode.service'
import { NewBarcodeTypes as BarcodeTypes } from '../../../../models/barcode-types.model'
import { SlideText } from '../scanner/slide-text.enum'
// import {ForTestComponent} from "../../../shared/components/calculator/modal/for-test/for-test.component";
import { CalculatorForBoxComponent } from '../../../shared/components/calculator/modal/for-box/calculator.component';

@Component({
  selector: 'app-control-scanner',
  templateUrl: './control-scanner.component.html',
  styleUrls: ['./control-scanner.component.css'],
  encapsulation: ViewEncapsulation.None
})
export class ControlScannerComponent implements OnInit {

  @ViewChild(CalculatorForPieceComponent)
  pieceCalc: CalculatorForPieceComponent;

  @ViewChild(CalculatorForWeightComponent)
  weightCalc: CalculatorForWeightComponent;

  @ViewChild(CalculatorForBoxComponent)
  boxCalc: CalculatorForBoxComponent;

  byStream: boolean;
  slideName: string;

  currentWares: Wares;
  showCurrentWares: boolean;
  waresOldAmount: number;

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  @ViewChild(AreYouSureComponent)
  aus: AreYouSureComponent;

  constructor(
    private barcodeService: BarcodeService,
    public localService: ComplicatedInventoryService,
    private msgService: SystemMessageService,
    private router: Router,
    private route: ActivatedRoute,
    private docsService: DocumentsService
  ) { }

  ngOnInit() {
    // this.rbs.setDownloadScreen();
    // this.getWaresList()
  }

  // private getWaresList(): void {
  //   this.localService
  //       .getDocData()
  //       .subscribe(
  //         (res: any) => this.handleGetWaresListGoodAnswer(res),
  //         (err: any) => this.handleGetWaresListBadAnswer(err),
  //         () => this.rbs.finalScreen()
  //       )
  // }
  //
  // private handleGetWaresListGoodAnswer(ans: Object): void {
  //   if (!this.msgService.isError(ans)) {
  //     this.rbs.finalScreen();
  //     let waresAr = [];
  //     for (const row of ans['rows']) {
  //       const waresEl: Wares = new Wares (
  //         row['wares']['name'],
  //         row['quantity'],
  //         row['wares']['code'],
  //         row['unit'],
  //         null,
  //         row['wares']['code'],
  //         row['wares']['visible'] );
  //       waresAr.push(waresEl)
  //     }
  //     this.localService.waresList = waresAr
  //   }
  // }
  //
  // private handleGetWaresListBadAnswer(err: string): void {
  //   this.msgService.systemErrorMessage = err;
  //   this.rbs.finalScreen()
  // }

  // hanldeSlideToggleClick(event: any): void {
  //   if (event.checked) {
  //     this.slideName = SlideText.on
  //     this.byStream = true
  //   } else {
  //     this.slideName = SlideText.off
  //     this.byStream = false
  //   }
  // }

  // handleFind(event: Object): void {
  //   this.rbs.setDownloadScreen();
  //   this.msgService.clearMessages();
  //   this.showCurrentWares = false;
  //
  //   this.barcodeService
  //       .identifyBarcode(event['value'])
  //       .subscribe(
  //         (res: any) => this.handleFindGoodAnswer(res),
  //         (err: any) => this.handleFindBadAnswer(err)
  //       )
  // }
  //
  // private handleFindGoodAnswer(ans: Object): void {
  //   this.rbs.finalScreen();
  //
  //   if (!this.msgService.isError(ans)) {
  //     if (ans['barcodetype'] === BarcodeTypes.wares) {
  //       const waresEl: Object = ans['data'];
  //       waresEl['barcode'] = ans['barcode'];
  //       this.checkIfStreaming(waresEl)
  //     } else {
  //       this.msgService.systemErrorMessage = 'Отсканирован неверный тип шк, нужен шк товара'
  //     }
  //   }
  // }
  //
  // private handleFindBadAnswer(err: any): void {
  //   this.msgService.systemErrorMessage = err;
  //   this.rbs.finalScreen()
  // }
  //
  // private checkIfStreaming(wares: Object): void {
  //
  //   const waresEl: Wares = new Wares( wares['name'], 1, wares['code'], wares['unit'], wares['weightbarcode'], wares['barcode'])
  //   let amount: number = this.localService.getWaresAmount(waresEl);
  //
  //   if (amount === null) {
  //     this.aus.open(
  //       '',
  //       `Данный товар (${waresEl.name}) не был до этого ни разу отсканирован. Вы уверены, что он должен быть в списке?`,
  //       '',
  //       'new-wares',
  //       waresEl )
  //   } else {
  //     amount = 0;
  //     this.addWaresInList(waresEl, amount)
  //   }
  // }
  //
  // private addWaresInList(waresEl: Wares, amount = 0): void {
  //   this.waresOldAmount = amount;
  //   waresEl.amount = this.waresOldAmount;
  //   this.currentWares = waresEl;
  //
  //   if (this.byStream) {
  //     waresEl.amount += 1;
  //     this.sendWaresToServer(waresEl)
  //   } else {
  //     this.invokeCalc(waresEl)
  //   }
  // }
  //
  // private invokeCalc(wares: Wares): void {
  //   if (wares.weightbarcode) {
  //     this.weightCalc.showWindow(wares.name, this.waresOldAmount)
  //   } else if (wares['unit']['name'] !== 'шт' && !wares.weightbarcode) {
  //     this.boxCalc.showWindow(wares.name, this.waresOldAmount, true, wares.unit['ratio'], wares.unit['name'])
  //   } else {
  //     this.pieceCalc.showWindow(wares.name, this.waresOldAmount, true, wares.unit['ratio'], wares.unit['name'])
  //   }
  // }
  //
  // handleCalcInput(event: Object): void {
  //   this.currentWares.amount = event['value'];
  //
  //   this.sendWaresToServer(this.currentWares)
  // }
  //
  // private sendWaresToServer(wares: Wares): void {
  //   this.rbs.setDownloadScreen();
  //
  //   this.localService
  //       .changeDocData(wares)
  //       .subscribe(
  //         (res: any) => this.handleGoodAnswerSendWaresToServer(res),
  //         (err: any) => this.handleBadAnswerSendWaresToServer(err),
  //       )
  // }
  //
  // private handleGoodAnswerSendWaresToServer(ans: Object): void {
  //   this.rbs.finalScreen();
  //
  //   if (!this.msgService.isError(ans)) {
  //     this.addInWaresList(this.currentWares);
  //     this.showCurrentWares = true
  //   }
  // }
  //
  // private handleBadAnswerSendWaresToServer(ans: string): void {
  //   this.rbs.finalScreen();
  //
  //   this.msgService.systemErrorMessage = ans
  // }
  //
  // private addInWaresList(wares: Wares): void {
  //   debugger;
  //   this.localService.changeWares(wares)
  // }
  //
  // tryToCompleteTask(): void {
  //   this.aus.open('', 'Вы уверены, что хотите завершить?', '', 'complete-task')
  // }
  //
  // handleAreYouSureResponse(event: any): void {
  //   if (event.modificator === 'complete-task' && event.value === true) {
  //     this.completeTask()
  //   } else if (event.modificator === 'new-wares' && event.value === true) {
  //     this.addWaresInList(event.item)
  //   }
  // }
  //
  // private completeTask(): void {
  //   this.rbs.setDownloadScreen();
  //
  //   this.docsService
  //       .changeTaskStatusToNext(this.localService.guid)
  //       .subscribe(
  //         (res: any) => this.handleCompleteTaskGoodAnswer(res),
  //         (err: any) => this.handleCompleteTaskBadAnswer(err),
  //         () => this.rbs.finalScreen()
  //       )
  // }
  //
  // private handleCompleteTaskGoodAnswer(ans: Object): void {
  //   if (!this.msgService.isError(ans)) {
  //     this.router.navigate(['load-tasks'], {relativeTo: this.route.parent})
  //   }
  // }
  //
  // private handleCompleteTaskBadAnswer(err: string): void {
  //   this.msgService.systemErrorMessage = err;
  //   this.rbs.finalScreen()
  // }

}
