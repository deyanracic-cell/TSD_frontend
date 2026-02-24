import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { PalletInventoryService } from '../../services/pallet-inventory.service';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { NewBarcodeTypes } from '../../../../models/barcode-types.model';
import { CalculatorForPieceComponent } from '../../../shared/components/calculator/modal/for-piece/calculator.component';
import { CalculatorForWeightComponent } from '../../../shared/components/calculator/modal/for-weight/calculator.component';
import { AreYouSureComponent } from '../../../shared/components/are-you-sure/are-you-sure.component';
import { PalletService } from '../../../shared/services/pallet.service';
import { TaskService } from '../../../shared/services/task.service';
import { QueryProgressBarComponent } from '../../../shared/components/query-progress-bar/query-progress-bar.component';
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';
import {CalcCommonComponent} from '../../../shared/components/calculator/calc-common/calc-common.component';

@Component({
  selector: 'app-pallet-inventory-check',
  templateUrl: './pallet-inventory-check.component.html',
  styleUrls: ['./pallet-inventory-check.component.css']
})
export class PalletInventoryCheckComponent implements OnInit {

  @ViewChild(CalcCommonComponent)
  commonCalc: CalcCommonComponent;

  @ViewChild(AreYouSureComponent)
  areYouSure: AreYouSureComponent;

  @ViewChild(QueryProgressBarComponent)
  qpb: QueryProgressBarComponent;

  waresArray: Array<any>;

  errorMsg: string;
  successMsg: string;

  private wares: Object;
  switcher: boolean;
  private isDisabled: boolean;

  constructor(
    public localService: PalletInventoryService,
    private router: Router,
    private route: ActivatedRoute,
    private palletService: PalletService,
    private barcodeService: BarcodeService,
    public taskService: TaskService,
    private rbs: RequestBlockScreenService
  ) {
    this.switcher = false;
  }

  private handleError(msg: string): void {
    this.errorMsg = msg;
    this.qpb.hideBar();
    this.rbs.finalScreen();
  }

  ngOnInit() {
    this.isDisabled = false;
    this.waresArray = this.localService.waresArray;
    this.correctWaresArrayWithWaresFromTask();
    this.clearAlerts();
  }

  private isExistInWaresArray(code: number): boolean {
    for (const item of this.waresArray) {
      if (item['code'] === code) {
        return true;
      }
    }

    return false;
  }

  private correctWaresArrayWithWaresFromTask(): void {
    for (const item of this.localService.waresArrayFromTaskService) {
      if (!this.isExistInWaresArray(item['waresid'])) {
        const chunk: Object = {
          code: item['waresid'],
          name: item['waresname'],
          actually: item['quantity'],
          weightbarcode: item['isWeightWares']
        };

        this.waresArray.push(chunk);
      }
    }
  }

  private clearAlerts(): void {
    this.errorMsg = '';
    this.successMsg = '';
  }

  switch(): void {
    document.getElementById('btn').blur();
    this.switcher = !this.switcher;
    this.isDisabled = true;
    this.isDisabled = false;
  }

  private tryToDeleteItem(item: Object): void {
    this.clearAlerts();
    this.areYouSure.open('', 'Вы уверены, что хотите удалить данную позицию?', item['name'], 'deleteItem', item);
  }

  tryToCompleteCheckPallet(): void {
    this.clearAlerts();
    this.areYouSure.open('', 'Вы уверены, что хотите завершить инвентаризацию паллет?', '', 'complete');
  }

  handleAreYouSure(event: any): void {
    if (event.modificator === 'complete') {
      if (event.value) {
        this.checkCompletePossibility();
        this.localService.waresArray = [];
      }
    } else if (event.modificator === 'deleteItem') {
      if (event.value) {
        // this.deleteItem(event.item);
        this.newDeleteFromPallet(event['item'])
      }
    }
  }

  private newDeleteFromPallet(value) {
    const data = {
      "taskid": this.taskService.taskid,
      "waresid": value['code']
    };
    this.localService.deleteFromPallet(data)
      .subscribe(
        (res: any) => {
          this.deleteItem(value)
        }, (err: any) => {
          this.errorMsg = err
        });
  }

  private checkCompletePossibility(): void {
    // for (let item of this.waresArray) {
    //   if (item['actually'] === 0) {
    //     this.errorMsg = 'Присутствуют позиций с 0 кол-вом по факту! Удалите их или внесите кол-во.';
    //     return;
    //   }
    // }

    this.createWaresSetForSending();
  }

  private deleteItem(item: Object): void {
    for (const idx in this.waresArray) {
      if (item['code'] === this.waresArray[idx]['code']) {
        this.localService.trashWaresArray.push(this.waresArray[idx]);
        this.waresArray.splice(parseInt(idx, 10), 1);
        this.successMsg = 'Позиция ' + item['name'] + ' была удалена из списка';
      }
    }
  }

  // Это тоже нужно добавить для работы сканера
  onScan(value) {
    this.handleFind({value});
  }
  // ---------------------------------------

  handleFind(event: any): void {
    this.clearAlerts();
    this.qpb.showBar();

    this.barcodeService
      .identifyBarcode(event.value)
      .subscribe(
        (res: any) => this.handleFindAnswer(res),
        (err: any) => this.handleError(err)
      );
  }

  private handleFindAnswer(res: any): void {
    if (res.error === false) {
      if (res.barcodetype === NewBarcodeTypes.wares) {
        this.wares = res.data;
        if (res.barcode.length > 6) {
          this.wares['barcode'] = res.barcode;
        } else {
          this.wares['barcode'] = '';
        }
        this.addBarcodeField(this.wares);
        if (this.switcher) {
          // this.handleCalcInput({value: 1});
          this.handleCalcInput({value: this.wares['unit']['ratio'] * this.wares['quantity']});
        } else {
          this.invokeCalc();
        }
      } else {
        this.errorMsg = 'Отсканирован неверный тип ШК. Нужен ШК товара.';
      }
    } else {
      this.errorMsg = res.mes;
    }
    this.qpb.hideBar();
  }

  private addBarcodeField(wares: Object): void {
    for (const item of this.waresArray) {
      if (item.code === wares['code']) {
        item.scannedBarcode = wares['barcode'];
      }
    }
  }

  private invokeCalc(): void {
    const wares: Object = this.localService.getWaresDataFrom(this.wares['code']);
    let amount = 0;

    if (wares !== null) {
      amount = wares['actually'];
    }
    // this.commonCalc.showModal(this.wares['ware'], amount);
    this.commonCalc.showModalOnly(this.wares, amount);
  }

  handleCalcInput(event: any): void {
    if (event.value > 0) {
      const success: boolean = this.localService.changeWaresInArray(this.wares['code'], event.value, this.switcher);

      if (success) { // на паллете есть данный товар
        this.ngOnInit();
      } else { // на паллете его нет
        if (event.value > 0) {
          this.localService.addWaresToArray(this.wares, event.value);
        } else {
          this.errorMsg = 'Нельзя вводить нулевое количество товара';
        }
      }

      this.sendWaresInInventoryDoc();
    }
  }

  private handleClickOnWares(wares: Object): void {
    this.errorMsg = '';
    this.wares = wares;
    this.invokeCalc();
  }

  private createWaresSetForSending(): void {
    const array: Array<any> = [];
    const arrayForTrashbin: Array<any> = [];
    const arrayNotEnough: Array<any> = [];

    const waresArray: Array<any> = this.waresArray.concat(this.localService.trashWaresArray);

    for (const item of waresArray) {
      const diff: number = item.supposed - item.actually;

      if (diff > 0) {
        arrayForTrashbin.push(this.createChunk(item, diff));
      } else if (diff < 0) {
        arrayNotEnough.push(this.createChunk(item, (-1) * diff));
      }

      array.push(this.createChunk(item, item.actually));
    }

    this.rbs.setDownloadScreen();

    if (arrayForTrashbin.length === 0 && arrayNotEnough.length === 0) {
      // this.completeCheckPallet(array);
      this.sendTime();
    } else {
      this.getTrashbin(array, arrayForTrashbin, arrayNotEnough);
    }
  }

  private createChunk(wares: Object, amount: number): Object {
    return {
      WCODE: wares['code'],
      customAmount: amount,
      bestbeforedate: wares['bestBeforeDate'],
      scannedBarcode: wares['scannedBarcode']
    };
  }

  private getTrashbin(array: Array<any>, arrayForTrashbin: Array<any> = [], arrayNotEnough: Array<any> = []): void {
    this.qpb.showBar();

    this.palletService
      .getTrashbinForWaresOnPallet()
      .subscribe(
        (res: any) => this.handleAnswerGetTrashbin(res, array, arrayForTrashbin, arrayNotEnough),
        (err: any) => this.handleError(err)
      );
  }

  private handleAnswerGetTrashbin(res: any, array: Array<any>,
                                  arrayForTrashbin: Array<any> = [],
                                  arrayNotEnough: Array<any> = []): void {
    if (res.error === false) {
      this.injectTrashbinBarcodeIntoArray(arrayForTrashbin, res.palletBarcode);
      this.injectTrashbinBarcodeIntoArray(arrayNotEnough, this.localService.pallet.barcode);
      if (arrayForTrashbin.length === 0) {
        this.moveWaresFromTrashbinToPallet(arrayNotEnough, res.palletBarcode, array);
      } else {
        this.completeTask()
        // this.sendWaresToTrashbin(array, arrayForTrashbin, arrayNotEnough, res.palletBarcode);
      }
    } else {
      this.errorMsg = res.mes;
      this.rbs.finalScreen();
      this.qpb.hideBar();
    }
  }

  private injectTrashbinBarcodeIntoArray(array: Array<any>, barcode: string): void {
    for (const item of array) {
      item.selectedPallet = barcode;
    }
  }

  // private sendWaresToTrashbin(arrayForStore: Array<any>,
  //                             arrayToSending: Array<any> = [],
  //                             arrayNotEnough: Array<any> = [],
  //                             barcode: string): void {
  //   this.palletService
  //       .fromPalletToPalletPtP(arrayToSending, this.localService.pallet.barcode)
  //       .subscribe(
  //         (res: any) => this.handleSendWaresToTrashbin(res, arrayForStore, arrayNotEnough, barcode),
  //         (err: any) => this.handleError(err)
  //       );
  // }

  // private handleSendWaresToTrashbin(ans: any,
  //                                   array: Array<any>,
  //                                   arrayNotEnough: Array<any>,
  //                                   barcode: string): void {
  //   if (ans[0].error === false) {
  //     if (arrayNotEnough.length > 0) {
  //       this.moveWaresFromTrashbinToPallet(arrayNotEnough, barcode, array);
  //     } else {
  //       // this.completeCheckPallet(array);
  //       this.sendTime();
  //     }
  //   } else {
  //     this.errorMsg = ans[0].mes;
  //     this.rbs.finalScreen();
  //   }
  // }

  private moveWaresFromTrashbinToPallet(arrayNotEnough: Array<any>, barcode: string, array: Array<any>): void {
    this.completeTask()
    // this.palletService
    //     .fromPalletToPalletPtP(arrayNotEnough, barcode)
    //     .subscribe(
    //       (res: any) => this.handleAnswerMoveWaresFromPtoP(res, array),
    //       (err: any) => this.handleError(err)
    //     );
  }

  private handleAnswerMoveWaresFromPtoP(ans: any, array: Array<any>): void {
    if (ans[0].error === false) {
      // this.completeCheckPallet(array);
      this.sendTime();
    } else {
      this.errorMsg = ans[0].mes;
      this.rbs.finalScreen();
      this.qpb.hideBar();
    }
  }

  private completeCheckPallet(array: Array<any>): void {
    this.palletService
      .correctPalletConsist(array, this.localService.pallet.barcode)
      .subscribe(
        (res: any) => this.handleCorrectionAnswer(res),
        (err: any) => this.handleError(err)
      );
  }

  private handleCorrectionAnswer(ans: any): void {
    if (ans[0].error === false) {
      this.sendTime();
    } else {
      this.errorMsg = ans[0].mes;
    }
  }

  private sendTime(): void {
    this.localService
      .sendTime()
      .subscribe(
        (res: any) => this.handleSendTimeAnswer(res),
        (err: any) => this.handleError(err)
      );
  }

  private handleSendTimeAnswer(ans: any): void {
    if (ans.error === false) {
      // this.sendWaresInInventoryDoc();
      this.completeTask();
    } else {
      this.errorMsg = ans.mes;
      this.rbs.finalScreen();
      this.qpb.hideBar();
    }
  }

  private sendWaresInInventoryDoc(): void {
    const wares: Array<any> = [];

    for (const item of this.waresArray) {
      const chunk: Object = {
        waresid: item['code'],
        quantity: item['actually'],
        price: '',
        barcodePrice: '',
        barcodeWares: item.barcode || item.scannedBarcode || '',
        noPrice: false,
        noWares: false
      };

      if (chunk['quantity'] !== 0) {
        wares.push(chunk);
      }
    }

    this.taskService
      .changeWaresArrayInTask(this.taskService.taskid, wares)
      .subscribe(
        (res: any) => this.handleAnswerSendWaresInInventoryDoc(res),
        (err: any) => this.handleError(err)
      );
  }

  private handleAnswerSendWaresInInventoryDoc(ans: any): void {
    if (ans.error === false) {
      // this.completeTask();
    } else {
      this.handleError(ans.mes);
    }
  }

  private completeTask(): void {
    this.taskService
      .completeTask(this.taskService.taskid, this.localService.pallet.barcode)
      .subscribe(
        (res: any) => this.handleAnswerCompleteTask(res),
        (err: any) => this.handleError(err)
      );
  }

  private handleAnswerCompleteTask(ans: any): void {
    if (ans.error === false) {
      this.localService.waresArray = [];
      this.localService.trashWaresArray = [];
      this.localService.waresArrayFromTaskService = [];
      localStorage.clear();
      this.router.navigate(['menu'], {relativeTo: this.route.root});
    } else {
      this.handleError(ans.mes);
    }
  }
}
