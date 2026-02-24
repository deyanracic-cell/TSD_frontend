import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { BarcodeService } from '../../../shared/services/barcode.service';
import { NewBarcodeTypes } from '../../../../models/barcode-types.model';
import { PalletService } from '../../../shared/services/pallet.service';
import { WorkWithPalletService } from '../../services/work-with-pallet.service';
import { QueryProgressBarComponent } from '../../../shared/components/query-progress-bar/query-progress-bar.component';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import {
  getTotalCount,
  modifyWaresSetForView
} from '../../helpers/storeSomeCalculations';
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';
import { catchError, finalize, map, switchMap } from 'rxjs/operators';
import {CalcCommonComponent} from '../../../shared/components/calculator/calc-common/calc-common.component';
import { of, throwError } from 'rxjs';

@Component({
  selector: 'app-work-with-pallet-pallet-scan',
  templateUrl: './pallet-scan.component.html',
  styleUrls: ['./pallet-scan.component.css']
})
export class WorkWithPalletPalletScanComponent implements OnInit {

  // @ViewChild(CalculatorForPieceComponent)
  // calcP: CalculatorForPieceComponent;
  //
  // @ViewChild(CalculatorForWeightComponent)
  // calcW: CalculatorForWeightComponent;

  @ViewChild(QueryProgressBarComponent)
  qpb: QueryProgressBarComponent;

  @ViewChild(CalcCommonComponent)
  commonCalc: CalcCommonComponent;

  // errorMsg: string;
  // successMsg: string;

  msg: string;
  btnDisabled: boolean;
  isPallet = false;

  _palletInfoViewState: boolean;
  _pallet: any;
  _palletInfoVisible: boolean;
  _moveAllTo: boolean;
  public combined_pallet: Object;

  public objectKeys = Object.keys;

  private valsForCalculator: Object;

  constructor(
    private barcodeService: BarcodeService,
    private router: Router,
    private route: ActivatedRoute,
    private palletService: PalletService,
    private localService: WorkWithPalletService,
    private sysMsgService: SystemMessageService,
    private rbs: RequestBlockScreenService,
  ) {}

  private handleError(msg: string): void {
    this.sysMsgService.systemErrorMessage = msg;
    this.qpb.hideBar();
  }

  ngOnInit() {
    this.msg = 'Отсканируйте ШК товара, места продажи или другого паллета';
    this._palletInfoViewState = false;
    this._moveAllTo = false;
    this.btnDisabled = false;
    this.valsForCalculator = {};
    this.getPalletInfo(this.palletService.pallet.barcode);
    this.isPallet = this.palletService.pallet.barcodetype === NewBarcodeTypes.pallet;
  }

  createTask(type: 'palletLifting'|'palletRemoving'|string): void {
    this.rbs.setDownloadScreen();
    this.localService.createPalletTask({
      type: type,
      palletBarcode: this.palletService.pallet.barcode,
    }).pipe(finalize(() => this.rbs.finalScreen()))
      .subscribe(
        res => {
          this.sysMsgService.systemSuccessMessage = 'Задание на ' +  (type === 'palletLifting' ? 'поднятие' : 'спуск') + ' паллеты создано';
          // this.router.navigate(['scanner'], {relativeTo: this.route.parent}).then();
        },
        err => this.handleError(err),
      )
  }

  changeOn(event: any): void {
    this.qpb.showBar();
    this.handleChangeOn(event.value);
    this.btnDisabled = true;
  }

  onScan(value) {
    this.changeOn({value})
  }

  private handleChangeOn(barcode: string): void {
    this.barcodeService
        .identifyBarcode(barcode)
        .pipe(
          switchMap(info => {
            if (info['barcodetype'] === NewBarcodeTypes.pallet && info['']) {
              return this.localService.getPalletsDirectionActivated(barcode)
                .pipe(map(activated => {
                  if (activated.activated) {
                    throw new Error('Нельзя работать с паллетом направления');
                  }
                  return info;
                }));
            }
            return of(info);
          }),
          catchError(err => throwError(err.message || err)),
        )
        .subscribe(
          (res: any) => this.handleAnswer(res),
          (err: any) => this.handleError(err)
        );
  }

  private handleAnswer(res: Object): void {
    // this.errorMsg = '';
    this.sysMsgService.clearMessages();

    if (res['error'] === false) {
      if (res['barcodetype'] === NewBarcodeTypes.wares) {
        let wares: any;
        wares = res['data'];
        wares.barcode = res['data']['code'];
        wares.bestbeforedate = this.palletService
             .getBestBeforeDate(
               {code: parseInt(res['data']['code'], 10)},
               this.palletService.pallet.additionalInfoPallet.waresSet)
             .bestBeforeDate;
        this.palletService.wares = wares;
        const amount: number = this.getAmountOfWaresOnPallet(wares.code);
        // if (amount > 0 || this.localService.isSiteBarcode) {
          this.qpb.hideBar();
          // if (wares.weightbarcode) {
          //   this.calcW.showWindow(wares.name, amount);
          // } else {
          //   this.calcP.showWindow(wares.name, amount);
          // }
          // фикс. нужно показывать в окне калькулятора общее кол-во одинаковых штучных товаров
            //  Весовые калькуляторы
            const totalAmount = getTotalCount(this.valsForCalculator, wares['code']);
            this.commonCalc.showModal(wares, totalAmount, true)
        // } else {
        //   // this.errorMsg = 'Запрошенная позиция не найдена на паллете';
        //   this.handleError('Запрошенная позиция не найдена на паллете');
        //   // this.qpb.hideBar();
        // }
      } else if (res['barcodetype'] === NewBarcodeTypes.site) {
        this.palletService.site = res;
        this.getPalletList(this.palletService.pallet.barcode, res['barcode']);
      } else if (res['barcodetype'] === NewBarcodeTypes.pallet) {
        if (/^PFREE\d{1,10}$/.test(res['barcode'])) {
          this.localService.setDataForCreatePallet = {
            createIsNeeded: false,
            barcode: res['barcode']
          };
        }
        this.palletService.goalPallet = res['data'];
        if (this._moveAllTo) {
          this.prepareToMoveAllWaresToAnotherPallet();
        } else {
          this.router.navigate(['pallet-to-pallet'], {relativeTo: this.route.parent});
        }
      } else {
        this.handleError('Отсканирован неверный тип штрихкода');
      }
    } else if (/^PFREE\d{1,10}$/.test(res['barcode'])) {
      this.localService.setDataForCreatePallet = {
        createIsNeeded: true,
        barcode: res['barcode']
      };
      if (this._moveAllTo) {
        this.prepareToMoveAllWaresToAnotherPallet()
      } else {
        this.router.navigate(['pallet-to-pallet'], {relativeTo: this.route.parent});
      }
    } else {
      this.handleError(res['mes']);
    }
  }


  private prepareToMoveAllWaresToAnotherPallet(): void {
    this.palletService
        .getPalletInfo(this.palletService.pallet.barcode)
        .subscribe(
          (res: any) => {
              if (res.error === false) {
                this.checkGoalPalletForMoveAllWaresToAnotherPallet(res.waresSet);
              } else {
                // this.errorMsg = res.mes;
                // this.qpb.hideBar();
                this.handleError(res.mes);
              }
          },
          (err: any) => this.handleError(err)
        );
  }

  private checkGoalPalletForMoveAllWaresToAnotherPallet(wares: any): void {
    if (this.localService.createPalletIsNeeded === true) {
      this.createNewPallet(this.localService.createPalletBarcode, wares);
    } else {
      this.moveAllWaresToAnotherPallet(wares);
    }
  }

  private moveAllWaresToAnotherPallet(wares: any): void {
    this.palletService
        .allFromPalletToPallet(wares, this.palletService.pallet.barcode, this.palletService.goalPallet.barcode)
        .subscribe(
          (res: any) => this.handleAnswerFromMoveAllPtP(res),
          (err: any) => this.handleError(err)
        );
  }

  private handleAnswerFromMoveAllPtP(res: any): void {
    if (res[0].error === false) {
      this.palletService.success = res[0].mes;
      this.router.navigate(['../'], {relativeTo: this.route.parent});
    } else {
      this.handleError(res.mes || res[0].mes);
    }
  }

  private createNewPallet(barcode: string, wares: any): void {
    this.palletService
        .moveFromOutsideToPallet(
          barcode,
          '',
          [],
          true)
        .subscribe(
          (res: any) => {
            if (res.error === false) {
              // this.successMsg = res.mes;
              this.sysMsgService.systemSuccessMessage = res.mes;
              this.palletService.goalPallet = res;
              this.moveAllWaresToAnotherPallet(wares);
            } else {
              this.handleError(res.mes);
            }
          },
          (err: any) => this.handleError(err)
        );
  }

  handleCalc(event: any): void {
    if (event.value > 0) {
      this.palletService.quantity = event.value;

      this.router.navigate(['wares-scanner'], {relativeTo: this.route.parent});
    }
  }

  private getPalletList(barcode: any, mpBarcode: string): void {
    this.palletService
        .getPalletInfo(barcode)
        .subscribe(
          (res: any) => this.handlePalletInfo(res, mpBarcode),
          (err: any) => this.handleError(err)
        );
  }

  private handlePalletInfo(res: any, mpBarcode: string): void {
      if (res.error === false) {
          if (!this._moveAllTo) {
            this.router.navigate(['pallet-to-site'], {relativeTo: this.route.parent});
          } else {
            this.moveAllWaresToSideSale(res.barcode.toUpperCase(), res, mpBarcode);
          }
      } else {
        this.handleError('Не найдено ни одной позиции на паллете');
      }
  }

  private moveAllWaresToSideSale(sideSaleGoal: string, palletList: any, mpBarcode: string): void {
    const waresArray: Array<Object> = [];

    for (const item of palletList.waresSet) {
      const chunk: Object = {
        WNAME: item.waresName,
        customAmount: item.quantity,
        scannedBarcode: '',
        WCODE: item.waresCode,
        bestbeforedate: item.bestbeforedate
      };
      waresArray.push(chunk);
    }

    this.palletService
        .moveAllWaresFromPalletToSideSale(mpBarcode.toUpperCase(), palletList.barcode, waresArray)
        .subscribe(
          (res: any) => {
            if (res.error === false) {
              this.ngOnInit();
              this.palletService.success = res.mes;
              this.router.navigate(['pall'], {relativeTo: this.route.root});
            } else {
              this.handleError(res.mes);
            }
          },
          (err: any) => this.handleError(err)
        );
  }

  private getInfoAboutPallet(): void {
    this._palletInfoViewState = !this._palletInfoViewState;
  }

  private getPalletInfo(barcode: string): void {
    this._pallet = {};
    this._palletInfoVisible = false;

    this.palletService
      .getPalletInfo(barcode)
      .subscribe(
        (res: any) => this.handleGetPalletInfo(res),
        (err: any) => this.handleError(err)
      );
  }

  private handleGetPalletInfo(res: any): void {
    if (res.error === false) {
      this._pallet = res;
      // console.log('Before', this._pallet['waresSet']);

      this.combined_pallet = modifyWaresSetForView(this._pallet['waresSet'], this.valsForCalculator)

      // console.log('After', new_pallet);
      const obj: Object = res['selectedMp'];
      obj['waresSet'] = res['waresSet'];
      this.palletService.additionalPalletInfo = obj;
      this._palletInfoVisible = true;
    } else {
      this.sysMsgService.systemErrorMessage = 'Паллет расформирован';
      this.router.navigate(['../'], {relativeTo: this.route.parent});
    }
  }

  private getCombinedPallet(): Array<Object> {
    return Object.keys(this.combined_pallet).map(key => this.combined_pallet[key]);
  }

  private getAmountOfWaresOnPallet(code: number): number {
    for (const item of this._pallet.waresSet) {
      if (item.waresCode === code) {
        return item.quantity;
      }
    }

    return 0;
  }

  switchMvAllWFromPToP(): void {
    document.getElementById('btn').blur();
    this._moveAllTo = !this._moveAllTo;
  }

  public openElementsInfo(el) {
    this.combined_pallet[el]['opened'] = !this.combined_pallet[el]['opened']
  }

}
