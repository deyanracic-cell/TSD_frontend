import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core'
import { Router, ActivatedRoute } from '@angular/router'

import { BarcodeService } from '../../../shared/services/barcode.service'
import { SystemMessageService } from '../../../shared/services/system-message.service'

import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component'
import { AreYouSureComponent } from '../../../shared/components/are-you-sure/are-you-sure.component'

import { CalculatorForPieceComponent } from '../../../shared/components/calculator/modal/for-piece/calculator.component'
import { CalculatorForWeightComponent } from '../../../shared/components/calculator/modal/for-weight/calculator.component'

import { ComplicatedInventoryService } from '../../services/complicated-inventory.service'
import { DocumentsService } from '../../../shared/services/documents.service'

import { SlideText } from './slide-text.enum'
import { Wares } from '../../classes/wares'
import { CalculatorForBoxComponent } from '../../../shared/components/calculator/modal/for-box/calculator.component'
import { CalculatorForBoxWeightComponent } from '../../../shared/components/calculator/modal/for-box-weight/calculator.component'
import { TaskService } from '../../../shared/services/task.service'
import { waresTypes } from '../../../../models/wares-types.model'
import { Tasks } from '../../enums/tasks.enum'
import { finalize } from 'rxjs/operators'

@Component({
    selector: 'app-scanner',
    templateUrl: './scanner.component.html',
    styleUrls: ['./scanner.component.css'],
    encapsulation: ViewEncapsulation.None,
})
export class ScannerComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  @ViewChild(AreYouSureComponent)
  aus: AreYouSureComponent;

  @ViewChild(CalculatorForPieceComponent)
  pieceCalc: CalculatorForPieceComponent;

  @ViewChild(CalculatorForWeightComponent)
  weightCalc: CalculatorForWeightComponent;

  @ViewChild(CalculatorForBoxComponent)
  boxCalc: CalculatorForBoxComponent;

  @ViewChild(CalculatorForBoxWeightComponent)
  boxWeightCalc: CalculatorForBoxWeightComponent

  byStream: boolean;
  slideName: string;

  currentWares: Wares;
  showCurrentWares: boolean;
  waresOldAmount: number;
  public tasksTypes: any;
  public alcohol: Object;
  public load: boolean;
  public addedWares: Object;

  constructor(
    private barcodeService: BarcodeService,
    private msgService: SystemMessageService,
    public localService: ComplicatedInventoryService,
    private docsService: DocumentsService,
    private router: Router,
    private route: ActivatedRoute,
    private _taskService: TaskService,
  ) { }

  ngOnInit() {
    this.load = true;
    if (this.localService.taskPalletActive && this.localService.site && this.localService.waresList ) {
      this.alcohol = {};
      this.addedWares = {};
      this.tasksTypes = Tasks;
      this.byStream = false;
      this.slideName = SlideText.off;
      this.showCurrentWares = false;
      this.load = false;
      if (this.localService.taskPalletActive['taskType'] === Tasks.inventoryOfMarkedGoods) {
        this.router.navigate(['scanner-inventory-of-marked'], {relativeTo: this.route.parent})
      }
    } else {
      this.router.navigate(['load-tasks'], {relativeTo: this.route.parent})
    }
  }

  hanldeSlideToggleClick(event: any): void {
    if (event.checked) {
      this.slideName = SlideText.on;
      this.byStream = true
    } else {
      this.slideName = SlideText.off;
      this.byStream = false
    }
  }

  handleFind(event: Object): void {
    this.load = true;
    this.msgService.clearMessages();
    this.showCurrentWares = false;
    this.identifyBarcode(event)
  }

  onScan(value) {
    this.handleFind({value})
  }

  private identifyBarcode(event) {
    this.rbs.setDownloadScreen();
    this.barcodeService
      .identifyBarcode(event['value'])
      .pipe(finalize(() => this.rbs.finalScreen()))
      .subscribe(
        (res: any) => {
          if (!res.error) {
            this.handleFindGoodAnswer(res)
          } else {
            this.finish(res.mes)
          }
        },
        (err: any) => this.finish(err)
      )
  }

  private handleFindGoodAnswer(res) {
    switch (res['barcodetype']) {
      case 'WARES':
        this.handleWaresTypeIsScanned(res);
        return;
      case 'MARK_2018':
      case 'MARK':
        if (this.localService.taskPalletActive['taskType'] === Tasks.inventoryAlco) {
          if (this.alcohol['code']) {
            this.handleMarkIsScanned(res)
          } else {
            this.finish('Сначала отсканируйте ШК алкоголя')
          }
        } else {
          this.finish('Марки должны сканироваться только при алкогольной инвентаризации')
        }
        return;
      default:
        this.finish('Отсканирован не верный тип ШК');
    }
  }


  private handleWaresTypeIsScanned(res) {
    switch (this.localService.taskPalletActive['taskType']) {
      case Tasks.inventoryControl:
      case Tasks.inventorySPVS:
        // Контррольная инвентаризация и СПВС проверяется есть ли товар в списке
        this.checkIfInWaresList(res);
        return;
      case Tasks.inventoryAlco:
        // Алкогольная инвентаризация, при сканировании товара, заменяется текущий алкоголь, ждет марку
        if (res['data']['alcohol']) {
          const oldCode = this.alcohol['barcode'];
          const oldScanAmountMarks = this.alcohol['scannedAmountMarks'];
          this.alcohol = res['data'];
          this.alcohol['counter'] = !this.alcohol['compoundAlcohol'];
          this.alcohol['barcode'] = this.alcohol['code'];
          this.alcohol['marks'] = [];
          this.alcohol['scannedAmountMarks'] = oldCode === this.alcohol['code'] ? oldScanAmountMarks : 0;
          this.alcohol['amount'] = this.calculateScannedWaresAmount(res['data']['code']);
          this.alcohol['compoundMarksAwaited'] = this.alcohol['compoundAlcohol'] ? this.calculateHowMuchCompoundMarksAwaited() : 1;
          this.alcohol['compoundMarksScanned'] = 0;
          this.success(res['data']['name'] + ' успешно отсканирован, сканируйте марку');
        } else {
          this.finish('Необходимо отсканировать ШК алкоголя')
        }
        return;
      case Tasks.inventory:
        // При простой инвентаризации каждый раз идет запрос - можно ли добавить данный товар
        this.checkIfYouCanScanThisWares(res);
        return;
      default:
        this.finish('Неизвестный тип задания');
        return;
    }
  }

  private handleMarkIsScanned(res) {
    if (this.alcohol['compoundAlcohol']) {
      this.alcohol['marks'].push(res.barcode);
      this.alcohol['compoundMarksScanned']++;
      const compoundMarksChecker = this.markCompoundAsScanned(res['data']['code']);
      if (compoundMarksChecker['exists']) {
        if (compoundMarksChecker['markNumbIsOk']) {
          if (this.alcohol['compoundMarksScanned'] < this.alcohol['compoundMarksAwaited']) {
            const difference = this.alcohol['compoundMarksAwaited'] - this.alcohol['compoundMarksScanned'];
            this.success('Осталось ' + difference + ' частей составного алкоголя')
          } else {
            this.sendWaresToServer(this.alcohol)
          }
        } else {
          this.finish('Отсканировано большее количество составного алкоголя, чем необходимо')
        }
      } else {
        this.finish('Марка не из состава составного алкоголя')
      }
    } else {
      this.alcohol['marks'] = [res['barcode']];
      this.sendWaresToServer(this.alcohol)
    }
  }

  private calculateScannedWaresAmount(code):number {
    let amount = 0;
    this.localService.waresList.forEach(x=> {
      if (x['code'] === code) {
        amount = x['amount']
      }
    });
    return amount
  }

  private calculateHowMuchCompoundMarksAwaited(): number {
    let awaited = 0;
    this.alcohol['compound'].forEach(x=> {
      awaited+=x['count']
    });
    return awaited
  }

  private markCompoundAsScanned(waresCode, clear=false):Object {
    let obj = {
      exists: false,
      markNumbIsOk: true
    };
    if (this.alcohol &&  this.alcohol['compound']) {
      this.alcohol['compound'].forEach(x => {
        if (waresCode && x['code'] === waresCode) {
          x['isScanned'] = true;
          obj.exists = true;
          x['marksScanned'] = x['marksScanned'] ? x['marksScanned'] + 1 : 1;
          if (x['marksScanned'] > x['count']) {
            obj.markNumbIsOk = false
          }
        }
        if (clear) {
          x['isScanned'] = false
        }
      });
    }
    return obj
  }


  private finish(mes='') {
    if (mes) {
      this.msgService.systemErrorMessage = mes
    }
    this.clearMarks();
    this.markCompoundAsScanned('', true);
    this.load = false;
    this.rbs.finalScreen();
  }

  private clearMarks() {
    this.alcohol['marks'] = [];
    this.alcohol['code'] = '';
    this.alcohol['compoundMarksScanned'] = 0;
  }

  private success(mes ='') {
    if (mes) {
      this.msgService.systemSuccessMessage = mes
    }
    this.load = false;
    this.rbs.finalScreen();
  }

  private checkIfInWaresList(res) {
    let waresInList = false;
    this.localService.waresList.forEach(x=>{
      if (res.data['code'] === x['code']) {
        waresInList = true
      }
    });
    if (waresInList) {
      this.handleWaresIsSuccessfullyScanned(res)
    } else {
      this.finish('Данной позиции нет в списке контрольного пересчета')
    }
  }

  private checkIfYouCanScanThisWares(ans) {
    this.localService.checkIfWaresAvailable(ans.data, this.localService.guidForWares)
      .subscribe(
        (res: any) => {
          if (!res.error) {
            this.handleWaresIsSuccessfullyScanned(ans)
          } else {
            this.finish('Нельзя сканировать данный товар')
          }
        }, (err: any) => this.finish(err)
      )
  }

  private handleWaresIsSuccessfullyScanned(ans: Object): void {
    this.rbs.finalScreen();
    const waresEl: Object = ans['data'];
    waresEl['barcode'] = ans['barcode'];
    this.calculateAmountOfAddedWare(waresEl);
  }

  private calculateAmountOfAddedWare(ware) {
    let waresEl = ware;
    const amount: number = this.localService.getWaresAmount(waresEl) || 0;
    waresEl['amount'] = amount;
    this.currentWares = waresEl;
    this.currentWares['old_amount_to_display'] = this.currentWares['amount'];
    if (this.byStream) {
      if (waresEl['unit']['name'] !== 'кг') {
        waresEl['amount'] = waresEl['amount'] + waresEl['unit']['ratio'];
      } else {
        waresEl['amount'] = waresEl['amount'] + waresEl['quantity'];
      }
      this.sendWaresToServer(waresEl);
    } else if (!this.byStream) {
      this.invokeCalc(waresEl)
    }
  }

  private invokeCalc(wares: Wares): void {
    this.load = false;
    this.rbs.finalScreen();
    if (wares.weightbarcode) {
      //  Весовые калькуляторы
      if (wares['unit']['name'] === 'кг') {
        //  Весовой Штучный
        this.weightCalc.showWindow(wares.name, wares['amount'], true)
      } else {
        //  Весовой коробочные
        this.boxWeightCalc.showWindow(wares.name, wares['amount'], true, wares.unit['ratio'], wares.unit['name'])
      }
    } else {
      //  Не весовые калькуляторы
      if (wares['unit']['name'] === 'шт') {
        // Штучный
        this.pieceCalc.showWindow(wares.name, wares['amount'], true, wares.unit['ratio'], wares.unit['name'])
      } else {
        // Коробочный
        this.boxCalc.showWindow(wares.name, wares['amount'], true, wares.unit['ratio'], wares.unit['name'])
      }
    }
  }

  handleCalcInput(event: Object): void {
    this.currentWares.amount = event['value'];
    this.addedWares['addedNumber'] = (event['value'] - this.currentWares['old_amount_to_display']).toFixed(3).toString();
    let normalized = parseInt(this.addedWares['addedNumber'].split('.')[1]);
    if (normalized === 0) {
      this.addedWares['addeddNumber'] = event['value'] - this.currentWares['old_amount_to_display']
    } else {
      this.addedWares['addeddNumber'] = (event['value'] - this.currentWares['old_amount_to_display']).toFixed(3)
    }
    this.sendWaresToServer(this.currentWares)
  }

  private sendWaresToServer(wares): void {
    this.rbs.setDownloadScreen();
    this.load = true;
    this.localService
      .changeDocData(wares)
      .subscribe(
        (res: any) => this.handleGoodAnswerSendWaresToServer(res),
        (err: any) => this.finish(err),
      )
  }

  private handleGoodAnswerSendWaresToServer(ans: Object): void {
    this.rbs.finalScreen();
    if (!this.msgService.isError(ans)) {
      // this.addInWaresList(this.currentWares);
      this.showCurrentWares = true;
      this.alcohol['scannedAmountMarks']++;
      this.getWaresList();
      setTimeout(() => this.showCurrentWares=false, 2000);
      if (this.alcohol['name']) {
        this.success('Алкоголь успешно добавлен');
        this.markCompoundAsScanned('', true);
      }
    } else {
      this.finish(ans['mes'])
    }
  }

  private getWaresList(): void {
    this.rbs.setDownloadScreen();
    this.localService
      .getDocData()
      .pipe(finalize(() => this.rbs.finalScreen()))
      .subscribe(
        (res: any) => this.handleGetWaresListGoodAnswer(res),
        (err: any) => this.finish(err)
      )
  }

  private handleGetWaresListGoodAnswer(ans: Object): void {
    if (!this.msgService.isError(ans)) {
      let waresAr = [];
      for (const row of ans['rows']) {
        const waresEl: Wares = new Wares(
          row['wares']['name'],
          row['quantity'],
          row['wares']['code'],
          row['unit'],
          null,
          row['wares']['code'],
          row['visible'],
          row['wares']['compoundAlcohol'] || false
        );
        waresAr.push(waresEl)
      }
      this.localService.waresList = waresAr;
      if (this.alcohol['code']) {
        this.alcohol['amount'] = this.calculateScannedWaresAmount(this.alcohol['code'])
      }
      this.alcohol['code'] = '';
      this.alcohol['counter'] = true;
      this.success();
    } else {
      this.finish(ans['mes'])
    }
  }

  handleAreYouSureResponse(event: any): void {
    if (event.modificator === 'complete-task' && event.value === true) {
      this.completeTask()
    } else if (event.modificator === 'ConfirmDelete' && event.value === true) {
      this.removeWares(event['item'])
    } else if (event.modificator === 'ConfirmClear' && event.value === true) {
      this.clearValue(event['item'])
    }
  }

  private completeTask(): void {
    this.rbs.setDownloadScreen();
    this.load = true;
    this.docsService
      .changeTaskStatusToNext(this.localService.guid)
      .subscribe(
        (res: any) => this.handleCompleteTaskGoodAnswer(res),
        (err: any) => this.finish(err),
        () => this.rbs.finalScreen()
      )
  }

  private handleCompleteTaskGoodAnswer(ans: Object): void {
    if (!this.msgService.isError(ans)) {
      this.router.navigate(['load-tasks'], {relativeTo: this.route.parent})
    } else {
      this.finish(ans['mes'])
    }
  }

  moveToListView(): void {
    this.router.navigate(['list'], {relativeTo: this.route.parent})
  }

  public handleAreUSureToDelete(wares) {
    const textMessage = wares.visible ? 'Позицию удалить нельзя, вы уверены, что хотите обнулить количество?' : 'Вы уверенны, что хотите удалить позицию?';
    const modificator = wares.visible ? 'ConfirmClear' : 'ConfirmDelete';
    this.aus.open('', textMessage, '', modificator, wares)
  }

  public removeWares(wares) {
    this.rbs.setDownloadScreen();
    this.load = true;
    let data = {
      "taskId": this.localService.guidForWares,
      "waresId": wares['code']
    };
    this.localService.deleteFromPallet(data)
      .subscribe(
        (res: any) => {
          if (!res['error']) {
            this.getWaresList()
          } else {
            this.finish(res['mes'])
          }
        }, (err: any) => {
          this.finish(err)
        });
  }
  public clearValue(value) {
    let wares = value;
    wares['amount'] = 0;
    this.sendWaresToServer(wares);
  }

  ngOnDestroy() {
    this.msgService.clearMessages()
  }
}
