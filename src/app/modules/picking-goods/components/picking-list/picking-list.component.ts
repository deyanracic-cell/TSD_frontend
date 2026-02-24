import { ViewChild, OnInit, Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { PickingProblemModalComponent } from '../modal/picking-problems.component';
import { NotEnoughComponent } from '../modal/not-enough/not-enough.component';
import { PickingService } from '../../services/picking.service';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { PalletService } from '../../../shared/services/pallet.service';
import { NewBarcodeTypes } from '../../../../models/barcode-types.model';
import { QueryProgressBarComponent } from '../../../shared/components/query-progress-bar/query-progress-bar.component';
import { AreYouSureComponent } from '../../../shared/components/are-you-sure/are-you-sure.component'
import {CalcCommonComponent} from '../../../shared/components/calculator/calc-common/calc-common.component';

@Component({
  selector: 'app-picking-list',
  templateUrl: './picking-list.component.html',
  styleUrls: ['./picking-list.component.css']
})
export class PickingGoodsPickingListComponent implements OnInit {

  @ViewChild(PickingProblemModalComponent)
  pickingProblem: PickingProblemModalComponent;

  @ViewChild(NotEnoughComponent)
  notEnough: NotEnoughComponent;

  @ViewChild(CalcCommonComponent)
  commonCalc: CalcCommonComponent;

  @ViewChild(QueryProgressBarComponent)
  qpb: QueryProgressBarComponent;

  @ViewChild(AreYouSureComponent)
  ays: AreYouSureComponent;

  errorMsg: string;
  successMsg: string;

  palletList: Array<any>;
  private wares: any;
  waresForAnotherPallet: any;
  private totalMissing: boolean;

  private _isMissing: boolean;
  private _createNewPallet: boolean;

  private pickedQuantity: number;
  private goal: any;

  private btnText: string;
  header: string;
  private units: string;
  private anotherPallet: any;
  private waresNonOrder: any;
  private waresOnCurrentPallet: Array<any>;

  private indexOfPalletListItem: number;

  constructor (
    public pickingService: PickingService,
    private barcodeService: BarcodeService,
    private router: Router,
    private route: ActivatedRoute,
    private palletService: PalletService
  ) {}

  private handleError(msg: string): void {
    this.errorMsg = msg;
    this.qpb.hideBar();
  }

  ngOnInit(): void {
    this._isMissing = false;
    this._createNewPallet = false;
    this.successMsg = '';
    this.palletList = [];
    this.wares = {};
    this.waresForAnotherPallet = 0;
    this.anotherPallet = 0;
    this.totalMissing = false;
    this.waresNonOrder = {};

    this.indexOfPalletListItem = 0;

    this.pickedQuantity = 0;
    this.btnText = 'Позиция отсутствует';
    this.header = 'Отсканируйте товарную позицию';

    this.createPalletList();

    if (this.pickingService.activeMap === null) {
      this.router.navigate(['complete-task'], {relativeTo: this.route.parent});
    } else {
      this.goal = this.pickingService.activeMap;
    }

    if (this.pickingService.barcodePA.toString() === '') {
      this.createPalletBtn();
    }

    if (this.goal.weightbarcode === true) {
      this.units = 'кг.';
    } else {
      this.units = 'шт.';
    }

    this.getArrayOfWaresOnPallet();
  }

  private createPalletList(): void {
    const map: any = this.pickingService.map;
    const activeChunk: number = this.pickingService.activeChunk;
    const pBarcode: string = map[activeChunk].palletBarcode;

    for (let idx = activeChunk; idx < map.length; idx++) {
      if (map[idx].palletBarcode !== pBarcode) {
        continue;
      }

      const el: any = map[idx];
      el['class'] = '';
      el['picking'] = 0;
      this.palletList.push(el);
      // console.log(el);
    }
  }

  createPalletBtn(): void {
    this.qpb.showBar();

    this.pickingService
        .createPallet()
        .subscribe(
          (res: any) => {
            if (res.error === false) {
              this.pickingService.codePA = res.palletCode;
              this.pickingService.barcodePA = res.palletBarcode;
              // this.showBarcodePA = this.pickingService.barcodePA.toString();
            } else {
              this.handleError(res.mes);
            }
            this.qpb.hideBar();
          },
          (err: any) => this.handleError(err)
        );
  }

  private getArrayOfWaresOnPallet(): void {
    this.qpb.showBar();

    this.palletService
        .getPalletInfo(this.goal.palletBarcode)
        .subscribe(
          (res: any) => {
            if (res.error === true)  {
              this.errorMsg = res.mes;
            } else {
              this.waresOnCurrentPallet = res.waresSet;
            }
            this.qpb.hideBar();
          },
          (err: any) => this.handleError(err)
        );
  }

  handleWaresBarcode(event: any): void {
    this.errorMsg = '';
    this.qpb.showBar();

    this.barcodeService
        .identifyBarcode(event.value)
        .subscribe(
          (res: any) => this.handleHandleWaresBarcodeAnswer(res),
          (err: any) => this.handleError(err)
        );
  }

  onScan(value) {
    this.handleWaresBarcode({value})
  }

  private handleHandleWaresBarcodeAnswer(ans: Object): void {
    if (ans['error'] === false) {
      this.handleBarcode(ans);
    } else {
      if (ans.hasOwnProperty('barcodetype')) {
        if (ans['barcodetype'] === 'NONE') {
          this.checkIsNewPallet(ans);
        }
      } else {
          this.handleError(ans['mes']);
      }
    }
  }

  private handleBarcode(data: any): void {
    if (data.barcodetype === NewBarcodeTypes.wares) {
      const waresOrder: number = this.checkIsNeeded(data.data.code);
      let amountOnPallet = 0;

      if (waresOrder > 0) {
        this.wares = data.data;
        this.waresForAnotherPallet = 0;
        this.commonCalc.showModal(this.wares, waresOrder);
        this.qpb.hideBar();
      } else if ((amountOnPallet = this.checkWaresIsOnPallet(data)) > 0) {
        this.header = 'Данной позиции нет в заказе. Отканируйте ШК паллета, куда хотите ее переместить или ШК другого товара';
        this.waresNonOrder = data.data;
        const dt: any = data.data;
        dt.quantity = amountOnPallet;
        this.waresForAnotherPallet = dt;
        this.qpb.hideBar();
      } else {
        this.header = 'Отсканируйте другой товар';
        this.qpb.hideBar();
      }
    } else if (data.barcodetype === NewBarcodeTypes.pallet && this.waresForAnotherPallet !== 0) {
      this.anotherPallet = data;
      this.qpb.hideBar();
      this.commonCalc.showModal(this.waresForAnotherPallet, this.waresForAnotherPallet.quantity);
    } else if (this.waresForAnotherPallet !== 0) {
      this.anotherPallet = data;
      this.checkIsNewPallet(data.barcode);
    } else {
      this.handleError('Отсканирован неверный тип штрихкода');
    }
  }

  private checkIsNeeded(code: any): number {
    for (const item of this.palletList) {
      if (item.code === code) {
        return item.order - item.picking;
      }
    }

    return 0;
  }

  private checkIsNewPallet(data: any): void {
    if (/^PFREE\d{1,10}$/.test(data.barcode)) {
      this._createNewPallet = true;
      this.anotherPallet = data;
      this.commonCalc.showModal(this.waresForAnotherPallet, this.waresForAnotherPallet.quantity);
    } else {
      this.handleError('Неверный тип штрихкода');
    }
    this.qpb.hideBar();
  }

  private checkWaresIsOnPallet(wares: any): number {
    let amount = 0;

    for (const item of this.waresOnCurrentPallet) {
      if (item.waresCode === wares.data.code) {
        amount = item.quantity;
      }
    }

    return amount;
  }

  solveProblem(item: any): void {
    this.pickingProblem.open(item);
  }

  handleMissingWares(event: any): void {
    this.wares = event.value;
    this.totalMissing = true;
    this._isMissing = true;

    const amountOfTrash: number = this.getWaresAmountOnPallet(event.value.code);
    this.moveToTrash(amountOfTrash);
  }

  handleNotEnoughQuantity(event: any): void {
    const wares: Object = {
      WCODE: event.wares.code,
      WNAME: event.wares.name,
      bestbeforedate: this.getBeforeBestDate(event.wares.code),
      customAmount: event.quantity,
      scannedBarcode: '',
      selectedPallet: this.pickingService.barcodePA
    };

    this.palletService
      .fromPalletToPallet(
        wares,
        this.goal.palletBarcode,
        wares['selectedPallet'],
        event.quantity )
      .subscribe(
        (res: any) => this.handleHandleNotEnoughQuantityAnswer(res, event, wares),
        (err: any) => this.errorMsg = err
      );
  }

  private handleHandleNotEnoughQuantityAnswer(ans: Array<Object>, event: Object, wares: Object): void {
    if (ans[0]['error'] === false) {
      this.palletList[this.indexOfPalletListItem]['class'] = 'warning';
      this.palletList[this.indexOfPalletListItem]['picking'] += event['quantity'];

      this.wares = wares;

      const amount: number = event['wares'].order - event['quantity'];
      const amountOfTrash: number = this.getWaresAmountOnPallet(wares['WCODE']);
      if (amount === 0) {
        this.correctOrder(wares, event['quantity']);
      } else {
        this.moveToTrash(amountOfTrash - event['quantity'], event['quantity']);
      }
    } else {
      this.errorMsg = ans['mes'];
    }
  }

  private handleWaresMove(res: Object, quantity: number): any {
    if (res['error'] === false) {
      this.changePalletList(quantity);
      this.checkComplitePallet();
    } else {
      this.handleError(res['mes']);
    }
  }

  private changePalletList(quantity: number): void {
    for (const item of this.palletList) {
      if (item.code === this.wares.code) {
        // item.picking += quantity;
        item.picking = item.order;
        item.class = 'success';
      }
    }
  }

  private checkComplitePallet(): void {
    let spaces = 0;
    let notEnough = false;

    for (const item of this.palletList) {
      if (item.class === '') {
        spaces++;
      }

      if (item.class !== 'success') {
        notEnough = true;
      }
    }

    if (spaces === 0 && notEnough === false) {
      this.nextPallet();
    } else if (spaces === 0 && notEnough) {
      this.router.navigate(['create-route'], {relativeTo: this.route.parent});
    }
  }

  private nextPallet(): void {
    const prevGoal: any = this.goal;
    this.pickingService.activeChunk += this.palletList.length;

    if (this.pickingService.activeMap === null) {
      this.router.navigate(['complete-task'], {relativeTo: this.route.parent});
    } else {
      this.goal = this.pickingService.activeMap;
      this.router.navigate(['pallet'], {relativeTo: this.route.parent});
    }
  }

  /**
   * Метод обрабатывает данные введенные в калькуляторе
   * @param event
   */
  getAmount(event: any): void {
    if (this.waresForAnotherPallet === 0) {
      this.errorMsg = '';

      const amount: number = this.checkIsNeeded(this.wares.code);

      let order = 0;
      let wares: any;
      let diff: number;

      for (const item of this.palletList) {
        if (item.code === this.wares.code) {
          order = item.order;
          wares = item;
          this.indexOfPalletListItem = this.palletList.indexOf(item);
          diff = item.order - item.picking;
          break;
        }
      }

      if (event.value > 0 && this.waresForAnotherPallet !== 0) {
        this.errorMsg = '';
        this.waresForAnotherPallet.amount = event.value;
      } else if ((event.value === diff && this.wares.weightbarcode === false) ||
                 (event.value <= diff * 1.15 && this.wares.weightbarcode)) {
        this.moveWares(event.value);
      } else if (event.value > diff && !this.wares.weightbarcode) {
        this.errorMsg = 'Отобрано товара больше, чем нужно';
      } else if (event.value > diff * 1.15 && this.wares.weightbarcode) {
        this.errorMsg = 'Отобрано товара больше, чем нужно';
      } else {
        this.notEnough.open(wares, event.value);
      }
    } else {
      if (this._createNewPallet) {
        this._createNewPallet = false;
        this.createNewPallet(event.value);
      } else {
        this.moveWaresToAnotherPallet(event.value);
      }
    }
  }

  private createNewPallet(amount: number): void {
      this.palletService
          .moveFromOutsideToPallet(
            this.anotherPallet.barcode,
            '',
            [],
            true )
          .subscribe(
            (res: any) => this.handleCreateNewPalletAnswer(res, amount),
            (err: any) => this.handleError(err)
          );
  }

  private handleCreateNewPalletAnswer(ans: Object, amount: number): void {
    if (ans['error'] === false) {
      this.successMsg = ans['mes'];
      this.moveWaresToAnotherPallet(amount);
      // this.router.navigate(['menu'], {relativeTo: this.route.root});
    } else {
      this.handleError(ans['mes']);
    }
  }

  private moveWaresToAnotherPallet(quantity: number): void {
    const wares: any = {
      WCODE: this.waresForAnotherPallet.code,
      WNAME: this.waresForAnotherPallet.name,
      bestbeforedate: this.getBestBeforeDateForCurrentPallet(this.waresForAnotherPallet.code),
      customAmount: quantity,
      scannedBarcode: '',
      selectedPallet: this.pickingService.barcodePA
    };

    this.palletService
      .fromPalletToPallet(
        wares,
        this.goal.palletBarcode,
        this.anotherPallet.barcode,
        quantity )
      .subscribe(
        (res: any) => {
          if (res[0].error === false) {
            this.successMsg = 'Товарная позиция ' + this.waresForAnotherPallet.name + ' успешно перемещена на паллет';
            this.header = 'Отсканируйте товарную позицию';
            this.waresForAnotherPallet = 0;
          } else {
            this.errorMsg = res.mes;
          }
        },
        (err: any) => this.handleError(err)
      );
  }

  private moveToTrash(amount: number, quantity = 0): void {
    const wares: Object = {
      WCODE: this.wares.WCODE || this.wares.code,
      WNAME: this.wares.WNAME || this.wares.name,
      bestbeforedate: this.getBeforeBestDate(this.wares.WCODE),
      customAmount: amount,
      scannedBarcode: '',
      selectedPallet: this.pickingService.virtualPallet.barcode
    };

    this.palletService
        .fromPalletToPallet(
          wares,
          this.goal.palletBarcode,
          wares['selectedPallet'],
          amount )
        .subscribe(
          (res: any) => this.handleMoveToTrashAnswer(res, quantity, wares),
          (err: any) => this.handleError(err)
        );
  }

  private handleMoveToTrashAnswer(ans: any, quantity: number, wares: Object): void {
    if (ans[0].error === true) {
      this.errorMsg = ans[0].mes;
    } else {
      if (this._isMissing) {
        for (const item of this.palletList) {
          if (item.code === this.wares.code) {
            item.picking = 0;
            item.class = 'danger';
          }
        }
      } else {
        if (quantity !== 0) {
          this.correctOrder(wares, quantity);
        } else {
          this.correctOrder(wares, wares['customAmount']);
        }
      }

      this.checkComplitePallet();
    }
  }

  private moveWares(quantity: number): void {
    const wares: any = {
      WCODE: this.wares.WCODE || this.wares.code,
      WNAME: this.wares.WNAME || this.wares.name,
      bestberodedate: this.getBeforeBestDate(this.wares.WCODE),
      customAmount: quantity,
      scannedBarcode: '',
      selectedPallet: this.pickingService.barcodePA
    };

    const amount: number = this.checkIsNeeded(this.wares.code) - quantity;
    const amountOfTrash: number = this.getWaresAmountOnPallet(this.wares.code);

    this.palletService
        .fromPalletToPallet(
          wares,
          this.goal.palletBarcode,
          wares.selectedPallet,
          quantity )
        .subscribe(
          (res: any) => {
            if (res[0].error === false) {
              this.palletList[this.indexOfPalletListItem]['class'] = 'success';
              this.palletList[this.indexOfPalletListItem]['picking'] = quantity;

              if (amount <= 0) {
                this.correctOrder(wares, quantity);
              } else if (amount > 0) {
                this.moveToTrash(amountOfTrash - quantity);
              }
            } else {
              this.errorMsg = res[0].mes;
            }
          },
          (err: any) => this.handleError(err)
        );
  }

  private getWaresAmountOnPallet(code: number): number {
    let amount = 0;

    for (const item of  this.waresOnCurrentPallet) {
      if (item.waresCode === code) {
        amount = item.quantity;
        break;
      }
    }

    return amount;
  }

  /**
   * Запрос делает движение в документе заказа в 1С
   * @param wares
   * @param quantity - количество позиции в движении
   */
  private correctOrder(wares: any, quantity: number): void {
    this.pickingService
        .move(
          wares.WCODE,
          quantity )
        .subscribe(
          (res: any) => {
            if (res.error === false) {
              this.handleWaresMove(res, quantity);
            } else {
              this.handleError(res.mes);
            }
          },
          (err: any) => this.handleError(err)
        );
  }

  private getBeforeBestDate(code: number): string {
    for (const item of this.palletList) {
      if (item.code === code) {
        return item.createDate;
      }
    }

    return '';
  }

  private getBestBeforeDateForCurrentPallet(code: number): string {
    for (const item of this.waresOnCurrentPallet) {
      if (item.waresCode === code) {
        return item.bestbeforedate;
      }
    }

    return '';
  }

  tryToCreatePallet(): void {
    this.ays.open('', 'Вы действительно хотите создать новый паллет?', '', 'create-pallet')
  }

  handleAreYouSure(event: Object): void {
    if (event['modificator'] === 'create-pallet') {
      if (event['value'] === true) {
        this.createPalletBtn()
      }
    }
  }

}
