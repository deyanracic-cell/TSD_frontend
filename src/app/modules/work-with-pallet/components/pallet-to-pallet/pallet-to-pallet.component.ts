import {Component, OnInit, HostListener, ViewChild} from '@angular/core';
import {Router, ActivatedRoute} from '@angular/router';
import {PalletService} from '../../../shared/services/pallet.service';
import {BarcodeService} from '../../../shared/services/barcode.service';
import {NewBarcodeTypes} from '../../../../models/barcode-types.model';
import {WorkWithPalletService} from '../../services/work-with-pallet.service';
import {QueryProgressBarComponent} from '../../../shared/components/query-progress-bar/query-progress-bar.component';
import {
  updateTotalCount,
  getTotalCount,
  modifyWaresSetForView,
  highlightItem
} from '../../helpers/storeSomeCalculations';
import {CalcCommonComponent} from '../../../shared/components/calculator/calc-common/calc-common.component';


@Component({
  selector: 'app-pallet-to-pallet',
  templateUrl: './pallet-to-pallet.component.html',
  styleUrls: ['./pallet-to-pallet.component.css']
})
export class WorkWithPalletPalletToPalletComponent implements OnInit {

  // @ViewChild(CalculatorForPieceComponent)
  // calcP: CalculatorForPieceComponent;
  //
  // @ViewChild(CalculatorForWeightComponent)
  // calcW: CalculatorForWeightComponent;

  @ViewChild(CalcCommonComponent)
  commonCalc: CalcCommonComponent;

  @ViewChild(QueryProgressBarComponent)
  qpb: QueryProgressBarComponent;

  waresSetForView: Array<any>;
  slideToggleModel: boolean;

  valsForCalculator: Object;

  errorMsg: string;
  successMsg: string;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private palletService: PalletService,
    private barcodeService: BarcodeService,
    private localService: WorkWithPalletService
  ) {
  }

  private handleError(msg: string): void {
    this.errorMsg = msg;
    this.qpb.hideBar();
  }

  ngOnInit() {
    this.clearMsg();
    this.qpb.showBar();
    this.waresSetForView = [];
    this.slideToggleModel = false;
    this.valsForCalculator = {};

    this.palletService
      .getPalletInfo(this.palletService.pallet.barcode)
      .subscribe(
        (res: any) => this.createWaresSetForView(res),
        (err: any) => this.handleError(err)
      );
  }

  private clearMsg(): void {
    this.errorMsg = '';
    this.successMsg = '';
  }

  private createWaresSetForView(data: any): void {
    if (data.error === false) {
      this.palletService.pallet = data;

      for (const item of data.waresSet) {
        item['class'] = '';
        item['picking'] = 0;
        this.waresSetForView.push(item);
      }

      const obj = modifyWaresSetForView(this.waresSetForView, this.valsForCalculator);
      this.waresSetForView = Object.keys(obj).map(key => obj[key]);

    } else {
      this.handleError('На паллете-источнике ничего нет');
    }
    this.qpb.hideBar();
  }

  handleFind(event: any): void {
    this.clearMsg();
    this.qpb.showBar();
    this.identifyBarcode(event.value);
  }

  onScan(value) {
    this.handleFind({value})
  }

  private identifyBarcode(value: any): void {
    this.barcodeService
      .identifyBarcode(value)
      .subscribe(
        (res: any) => this.handleBarcode(res),
        (err: any) => this.handleError(err)
      );
  }

  private handleBarcode(data: any): void {
    console.log(data)
    console.log(NewBarcodeTypes.wares)
    if (data.barcodetype === NewBarcodeTypes.pallet) {
      this.palletService.pallet = data.data;
      this.router.navigate(['pallet-scanner'], {relativeTo: this.route.parent});
    } else if (data.barcodetype === NewBarcodeTypes.wares) {
      this.handleWaresBarcode(data);
    } else {
      this.handleError('Отсканированн неверный тип штрихкода');
    }
  }

  private handleWaresBarcode(data: any): void {
    const isExistOnPallet: number = this.checkExistance(data.data.code);
    const pickingFromPallet: number = this.getPicking(data.data.code);

    if (isExistOnPallet > 0) {
      let amount = isExistOnPallet - pickingFromPallet < 0 ? 0 : isExistOnPallet - pickingFromPallet;
      this.handleWares(data, amount);
      // } else if (this.localService.isSiteBarcode) {
    } else {
      this.localService.fromTrashbin = true;
      this.handleWares(data, 0);
    }
    // else {
    //   this.handleError('Данного товара нет на паллете-источнике');
    // }
  }

  private checkExistance(barcode: any): number {
    let existance = 0;
    for (const item of this.waresSetForView) {
      if (item.waresCode === barcode) {
        existance = item.quantity;
      }
    }

    return existance;
  }

  private getPicking(barcode: string): number {
    let picking = 0;

    for (const item of this.waresSetForView) {
      if (item.waresCode === barcode) {
        picking = item.picking;
      }
    }

    return picking;
  }

  private handleWares(wares: Object, amount: number): void {
    this.palletService.wares = wares;
    if (!this.slideToggleModel) {
      const totalAmount = getTotalCount(this.valsForCalculator, wares['data']['code']);
      this.commonCalc.showModal(wares['data'], totalAmount, true);
      this.qpb.hideBar();
    } else {
      if (this.localService.createPalletIsNeeded) {
        this.createNewPallet(wares['data'], 1);
      } else {
        this.relocateWares(1);
      }
    }
  }

  private createNewPallet(data: any = {}, amount: number): void {
    this.palletService
      .moveFromOutsideToPallet(
        this.localService.createPalletBarcode,
        '',
        [],
        true)
      .subscribe(
        (res: any) => {
          if (res.error === false) {
            this.localService.initCreatePallet();
            this.successMsg = res.mes;
            this.palletService.goalPallet = res;
            this.relocateWares(amount);
          } else {
            this.handleError(res.mes);
          }
        },
        (err: any) => this.handleError(err)
      );
  }

  private relocateWares(amount: number): void {
    const array: Array<Object> = [];
    const wares: Object = {};
    wares['WCODE'] = this.palletService.wares.data.code;
    wares['WNAME'] = this.palletService.wares.data.name;
    wares['customAmount'] = amount;
    wares['selectedPallet'] = this.palletService.goalPallet.barcode;
    wares['bestbeforedate'] = this.getBestBeforeDate(wares['WCODE']);

    array.push(wares);
    // if (this.localService.fromTrashbin) {
    // this.moveFromTrashbinToPallet(array);
    // } else {
    this.moveFromPalletToPalletPtP(array, this.palletService.pallet.barcode);
    // }
  }

  private getBestBeforeDate(code: any): string {
    for (const item of this.palletService.pallet.waresSet) {
      if (item.waresCode === code) {
        return item.bestbeforedate;
      }
    }

    return '';
  }

  private moveFromTrashbinToPallet(array: Array<Object>): void {
    this.palletService
      .getTrashbinForWaresOnPallet()
      .subscribe(
        (res: any) => this.handleGetTrashbinAnswer(res, array),
        (err: any) => this.handleError(err)
      );
  }

  private handleGetTrashbinAnswer(ans: any, array: Array<Object>): void {
    if (ans.error === false) {
      this.moveFromPalletToPalletPtP(array, ans.palletBarcode);
    } else {
      this.handleError(ans.mes);
    }
  }

  private moveFromPalletToPalletPtP(array: Array<Object>, sourcePalletBarcode: string): void {
    for (const item of array) {
      this.palletService
        .fromPalletToPalletPtP(array, sourcePalletBarcode)
        .subscribe(
          (res: any) => this.handleSuccessRelocate(res, item['customAmount']),
          (err: any) => this.handleError(err)
        );
    }
  }

  private handleSuccessRelocate(data: any, amount: number): void {
    if (data[0].error === false) {
      this.successMsg = 'Перемещение позиции с паллеты на паллету завершено удачно';
      this.changeData(amount);
    } else {
      this.handleError(data[0].mes);
    }
  }

  private changeData(amount: number): void {
    for (const item of this.waresSetForView) {
      if (item.waresCode.toString() === this.palletService.wares['data']['code']) {
        item['picking'] += amount;

        highlightItem(item);

        this.qpb.hideBar()
        updateTotalCount(this.valsForCalculator, item['waresCode'], amount)

        return
      }
    }

    this.waresSetForView.push({
      waresCode: this.palletService.wares.data.code,
      waresName: this.palletService.wares.data.name,
      bestbeforedate: '',
      quantity: 0,
      class: 'newlyAdded',
      picking: amount
    })
    this.qpb.hideBar();
  }

  handleCalcInput(event: any): void {
    if (event.value > 0) {
      if (this.localService.createPalletIsNeeded) {
        this.createNewPallet({}, event.value);
      } else {
        this.relocateWares(event.value);
      }
    }
  }

  handleClickToReturn(): void {
    this.router.navigate(['pall'], {relativeTo: this.route.root});
  }
}
