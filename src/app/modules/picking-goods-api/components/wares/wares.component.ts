import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { PickingGoodsApiService } from '../../services/picking-goods-api.service';
import { ActivatedRoute, Router } from '@angular/router';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { AreYouSureComponent } from '../../../shared/components/are-you-sure/are-you-sure.component';
import { CalculatorForPieceComponent } from '../../../shared/components/calculator/modal/for-piece/calculator.component';
import { CalculatorForWeightComponent } from '../../../shared/components/calculator/modal/for-weight/calculator.component';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { NewBarcodeTypes } from '../../../../models/barcode-types.model';
import { PalletService } from '../../../shared/services/pallet.service';
import { QueryProgressBarComponent } from '../../../shared/components/query-progress-bar/query-progress-bar.component';
import { ConfirmNextPalletComponent } from '../modal/confirm-next-pallet/confirm-next-pallet.component';
import { PauseComponent } from '../modal/pause/pause.component';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { IdleService } from '../../../shared/services/idle.service';

@Component({
  selector: 'app-wares',
  templateUrl: './wares.component.html',
})
export class WaresComponent implements OnInit, OnDestroy {

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  @ViewChild(AreYouSureComponent)
  ays: AreYouSureComponent;

  @ViewChild(CalculatorForPieceComponent)
  calcPiece: CalculatorForPieceComponent;

  @ViewChild(CalculatorForWeightComponent)
  calcWeight: CalculatorForWeightComponent;

  @ViewChild(QueryProgressBarComponent)
  qpb: QueryProgressBarComponent;

  @ViewChild(ConfirmNextPalletComponent)
  confirmNextPallet: ConfirmNextPalletComponent;

  @ViewChild(PauseComponent)
  pause: PauseComponent;

  header: string;
  activeWares: Array<any>;
  waresForAnotherPallet: any;
  anotherPallet: any;
  private waresOnCurrentPallet: any;
  private pickedItem: any;
  private indexOfPickedItem: number;
  private infelicity: number;
  private _createNewPallet: boolean;
  private idle: any;

  constructor(
    public pickingGoodsApiService: PickingGoodsApiService,
    private router: Router,
    private route: ActivatedRoute,
    private barcodeService: BarcodeService,
    private palletService: PalletService,
    private systemMessageService: SystemMessageService,
    private idleService: IdleService,
  ) { }

  ngOnInit() {
    if (this.pickingGoodsApiService.activePallet['pallet_barcode']) {
      this.systemMessageService.clearMessages();
      this.idle = this.idleService.init(this.pickingGoodsApiService.idleTimeout)
        .subscribe(res => this.handlePausePickingBtn());
      this._createNewPallet = false;
      this.infelicity = 1.15;
      this.activeWares = this.pickingGoodsApiService.activePallet['wares'];
      this.checkCompletePallet();
      this.header = 'Отсканируйте товарную позицию';
      this.waresForAnotherPallet = false;
      this.getArrayOfWaresOnPallet();
    } else {
      this.router.navigate(['pallet'], { relativeTo: this.route.parent });
    }
  }

  ngOnDestroy() {
    this.idleService.destroy();
    if (this.idle) {
      this.idle.unsubscribe();
    }
  }

  /* получает товары на текущем паллете */
  private getArrayOfWaresOnPallet(): void {
    this.rbs.setDownloadScreen();

    this.palletService
      .getPalletInfo(this.pickingGoodsApiService.activePallet['pallet_barcode'])
      .subscribe(
        (res: any) => {
          if (res.error === true)  {
            this.systemMessageService.systemErrorMessage = res.mes;
          } else {
            this.waresOnCurrentPallet = res.waresSet;
          }
          this.rbs.finalScreen();
        },
        (err: any) => this.handleError(err)
      );
  }

  /* Количество товара на паллете с кодом code */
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

  /* проверка наличия товара на паллете */
  private checkWaresIsOnPallet(wares: any): number {
    let amount = 0;
    for (const item of this.waresOnCurrentPallet) {
      if (item.waresCode === wares.data.code) {
        amount = item.quantity;
      }
    }
    return amount;
  }

  tryToCreatePallet(): void {
    this.ays.open('', 'Вы действительно хотите создать новый паллет?', '', 'create-pallet')
  }

  handleAreYouSure(event: Object): void {
    if (event['modificator'] === 'create-pallet' && event['value'] === true) {
        this.createPalletBtn();
    }
  }

  private createPalletBtn(): void {
    this.rbs.setDownloadScreen();
    const wares = this.getWaresForAction(false);
    if (wares.length > 0) {
      this.pickingGoodsApiService.waresAction(wares, false).subscribe(
        (res: any) => this.handleWaresActionCreatePallet(res),
        (err: any) => this.handleError(err)
      );
    } else {
      this.newVirtualPallet();
    }
  }

  private handleWaresActionCreatePallet(ans: any): void {
    if (ans.error === true) {
      this.handleError(ans.message);
    } else {
      this.newVirtualPallet();
    }
  }

  private newVirtualPallet(): void {
    this.pickingGoodsApiService.newVirtualPallet().subscribe(
      (res: any) => this.handleCreatePallet(res),
      (err: any) => this.handleError(err)
    );
  }

  private handleCreatePallet(ans: any): void {
    if (ans.error === true) {
      this.handleError(ans.message)
    } else {
      this.systemMessageService.systemSuccessMessage = 'Виртуальная паллета создана';
      this.pickingGoodsApiService.virtualPallet = ans.virtual_pallet;
      this.pickingGoodsApiService.next().subscribe(
        (res: any) => this.handleNext(res),
        (err: any) => this.handleError(err)
      );
    }
  }

  private handleNext(ans: any): void {
    if (ans.error === true) {
      this.handleError(ans.message);
    } else if (ans.complete === true) {
      this.rbs.finalScreen();
      this.router.navigate(['pallet'], { relativeTo: this.route.parent });
    } else {
      if (this.pickingGoodsApiService.activePallet['pallet_barcode'] === ans.pallet_barcode) {
        this.pickingGoodsApiService.setActivePallet(ans);
        this.ngOnInit();
      } else {
        this.rbs.finalScreen();
        this.router.navigate(['pallet'], { relativeTo: this.route.parent });
      }
    }
  }

  handleWaresBarcode(event: any): void {
    this.systemMessageService.clearMessages();
    this.rbs.setDownloadScreen();

    this.barcodeService
      .identifyBarcode(event.value)
      .subscribe(
        (res: any) => this.handleIdentifyBarcode(res),
        (err: any) => this.handleError(err)
      );
  }

  onScan(value) {
    this.handleWaresBarcode({value})
  }

  private handleIdentifyBarcode(ans: any): void {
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
        this.pickedItem = data.data;
        this.waresForAnotherPallet = false;

        if (data.data.weightbarcode) {
          this.calcWeight.showWindow(data.data.name, waresOrder);
        } else {
          this.calcPiece.showWindow(data.data.name, waresOrder);
        }
        this.rbs.finalScreen();
      } else if ((amountOnPallet = this.checkWaresIsOnPallet(data)) > 0) {
        this.header = 'Данной позиции нет в заказе. Отканируйте ШК паллета, куда хотите ее переместить или ШК другого товара';
        this.waresForAnotherPallet = data.data;
        this.waresForAnotherPallet.quantity = amountOnPallet;
        this.rbs.finalScreen();
      } else {
        this.header = 'Отсканируйте другой товар';
        this.rbs.finalScreen();
      }
    } else if (data.barcodetype === NewBarcodeTypes.pallet && this.waresForAnotherPallet) {
      this.anotherPallet = data;
      this.rbs.finalScreen();
      if (this.waresForAnotherPallet.weightbarcode) {
        this.calcWeight.showWindow(this.waresForAnotherPallet.name, this.waresForAnotherPallet.quantity);
      } else {
        this.calcPiece.showWindow(this.waresForAnotherPallet.name, this.waresForAnotherPallet.quantity);
      }
    }  else if (this.waresForAnotherPallet) {
      this.checkIsNewPallet(data);
    } else {
      this.handleError('Отсканирован неверный тип штрихкода');
    }
  }

  private checkIsNewPallet(data): void {
    if (/^PFREE\d{1,10}$/.test(data.barcode)) {
      this._createNewPallet = true;
      this.anotherPallet = data;

      if (this.waresForAnotherPallet.weightbarcode) {
        this.calcWeight.showWindow(this.waresForAnotherPallet.name, this.waresForAnotherPallet.quantity);
      } else {
        this.calcPiece.showWindow(this.waresForAnotherPallet.name, this.waresForAnotherPallet.quantity);
      }
    } else {
      this.handleError('Неверный тип штрихкода');
    }
    this.rbs.finalScreen();
  }

  private checkIsNeeded(code: any): number {
    for (const item of this.activeWares) {
      if (item.code === code) {
        return item.total - item.picking;
      }
    }
    return 0;
  }

  /**
   * Метод обрабатывает данные введенные в калькуляторе
   * @param event
   */
  getAmount(event: any): void {
    if (!this.waresForAnotherPallet) {
      this.systemMessageService.clearMessages();

      const amount: number = this.checkIsNeeded(this.pickedItem.code);

      let order = 0;
      let wares: any;
      let diff: number;

      for (const item of this.activeWares) {
        if (item.code === this.pickedItem.code) {
          order = item.total;
          wares = item;
          diff = item.total - item.picking;
          this.indexOfPickedItem = this.activeWares.indexOf(item);
          break;
        }
      }

      if ((event.value <= diff && this.pickedItem.weightbarcode === false) ||
        (event.value <= diff * this.infelicity && this.pickedItem.weightbarcode)) {
        this.activeWares[this.indexOfPickedItem].picking += event.value;
        this.checkCompletePallet();
      } else if ((event.value > diff && !this.pickedItem.weightbarcode) ||
        (event.value > diff * this.infelicity && this.pickedItem.weightbarcode)) {
        this.systemMessageService.systemErrorMessage = 'Отобрано товара больше, чем нужно';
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
      this.systemMessageService.systemSuccessMessage = ans['mes'];
      this.moveWaresToAnotherPallet(amount);
    } else {
      this.handleError(ans['mes']);
    }
  }

  private moveWaresToAnotherPallet(quantity: number): void {
    this.rbs.setDownloadScreen();
    this.pickingGoodsApiService.relocateWareToPallet(this.anotherPallet.barcode, this.waresForAnotherPallet.code, quantity)
      .subscribe(
        (res: any) => {
          if (res.error === true) {
            this.handleError(res.message);
          } else if (res.success === true) {
            this.systemMessageService.systemSuccessMessage =
              'Товарная позиция ' + this.waresForAnotherPallet.name + ' успешно перемещена на паллет';
            this.header = 'Отсканируйте товарную позицию';
            this.waresForAnotherPallet = false;
            this.rbs.finalScreen();
          } else {
            this.handleError('Не известный ответ');
          }
        },
        (err: any) => this.handleError(err)
      );
  }

  private checkCompletePallet(): boolean {
    let result = true;
    const infelicity = this.infelicity;
    this.activeWares = this.activeWares.map(
      (ware, index, wares) => {
        if (ware.total <= ware.picking && ware.picking <= infelicity * ware.total) {
          ware.class = 'success';
          ware.done = true;
          ware.action = 'relocate';
        } else if (!ware.done) {
          if (ware.picking === 0) {
            ware.action = 'remove';
          } else if (ware.picking < ware.total) {
            ware.action = 'relocate';
            ware.class = 'warning';
          } else {
            ware.action = 'unknown';
          }
          result = false;
        } else {
          ware.done = false;
          result = false;
        }
        return ware;
      }
    );
    return result;
  }

  handleNextPalletBtn() {
    if (this.checkCompletePallet()) {
      this.handleConfirmNextPallet({confirm: true});
    } else {
      this.confirmNextPallet.open(this.activeWares);
    }
  }

  handleConfirmNextPallet(event: any): void {
    const wares = this.getWaresForAction();
    if (wares.length > 0) {
      this.rbs.setDownloadScreen();
      this.pickingGoodsApiService.waresAction(wares).subscribe(
        (res: any) => this.handleWaresAction(res),
        (err: any) => this.handleError(err),
      );
    }
  }

  private getWaresForAction(remove = true): Array<any> {
    const wares = [];
    for (const ware of this.activeWares) {
      if (!(ware.action === 'unknown' || (!remove && ware.action === 'remove'))) {
        wares.push({
          ware_code: ware.code,
          amount: ware.picking,
          action: ware.action,
        });
      }
    }
    return wares;
  }

  private handleWaresAction(ans: any): void {
    if (ans.error === true) {
      this.handleError(ans.message);
    } else {
      this.rbs.finalScreen();
      this.router.navigate(['pallet'], { relativeTo: this.route.parent });
    }
  }

  setPause(): void {
    this.rbs.setDownloadScreen();
    const wares = this.getWaresForAction(false);
    if (wares.length > 0) {
      this.pickingGoodsApiService.waresAction(wares, false).subscribe(
        (res: any) => {
          if (!res.error) {
            this.handlePausePickingBtn();
          } else {
            this.handleError(res.message);
          }
        },
        (err: any) => this.handleError(err)
      );
    } else {
      this.handlePausePickingBtn();
    }
  }

  handlePausePickingBtn(): void {
    this.rbs.setDownloadScreen();
    this.pickingGoodsApiService.pausePicking().subscribe(
      (res: any) => {
        if (res.error === true) {
          this.handleError(res.message);
        } else {
          this.rbs.finalScreen();
          this.router.navigate(['pallet'], { relativeTo: this.route.parent })
        }
      },
      (err: any) => this.handleError(err)
    );
  }

  handlePausePicking(event: any): void {
    if (event.success === true) {
      this.router.navigate(['pallet'], { relativeTo: this.route.parent })
    }
  }

  private handleError(err: string): void {
    this.systemMessageService.systemErrorMessage = err;
    this.rbs.finalScreen();
  }

}
