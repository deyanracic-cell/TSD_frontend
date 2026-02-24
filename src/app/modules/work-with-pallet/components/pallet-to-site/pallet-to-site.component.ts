import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { PalletService } from '../../../shared/services/pallet.service';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { NewBarcodeTypes } from '../../../../models/barcode-types.model';
import { QueryProgressBarComponent } from '../../../shared/components/query-progress-bar/query-progress-bar.component';
import {
  updateTotalCount,
  getTotalCount,
  modifyWaresSetForView,
  highlightItem
} from '../../helpers/storeSomeCalculations';
import {CalcCommonComponent} from '../../../shared/components/calculator/calc-common/calc-common.component';

@Component({
  templateUrl: './pallet-to-site.component.html',
  styleUrls: ['./pallet-to-site.component.css']
})
export class WorkWithPalletPalletToSiteComponent implements OnInit {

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
    private barcodeService: BarcodeService
  ) {}

  private handleError(msg: string): void {
    this.errorMsg = msg;
    this.qpb.hideBar();
  }

  ngOnInit() {
    this.clearMsg();
    this.waresSetForView = [];
    this.slideToggleModel = false;
    this.valsForCalculator = {};
    this.qpb.showBar();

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

      this.qpb.hideBar();
    } else {
      this.handleError('На паллете-источнике ничего нет');
    }
  }

  handleFind(event: any): void {
    this.clearMsg();
    this.qpb.showBar();

    this.barcodeService
      .identifyBarcode(event.value)
      .subscribe(
        (res: any) => this.handleBarcode(res),
        (err: any) => this.handleError(err)
      );
  }

  onScan(value) {
    this.handleFind({value})
  }

  private handleBarcode(data: any): void {
    if (data.barcodetype === NewBarcodeTypes.pallet) {
      this.palletService.pallet = data.data;
      this.router.navigate(['pallet-scanner'], {relativeTo: this.route.parent});
    } else if (data.barcodetype === NewBarcodeTypes.wares) {
      this.handleWaresBarcode(data);
    } else {
      this.handleError('Отсканированн неверный тип штрихкода')
    }
  }

  private handleWaresBarcode(data: any): void {

    this.palletService.wares = data;
    if (!this.slideToggleModel) {
      // if (data.data['weightbarcode']) {
        //  Весовые калькуляторы

        const totalAmount = getTotalCount(this.valsForCalculator, data.data['code']);
        this.commonCalc.showModal(data.data, totalAmount, true);
      // }
    } else {
      this.relocateWares(1);
    }
    // } else {
    //   this.handleError('Данного товара нет на паллете-источнике');
    // }

    this.qpb.hideBar();
  }

  private relocateWares(amount: number): void {
    const array: Array<any> = [];
    const wares: any = {};

    wares.WCODE = this.palletService.wares.data.code;
    wares.WNAME = this.palletService.wares.data.name;
    wares.customAmount = amount;
    wares.bestbeforedate = this.getBestBeforeDate(wares.WCODE);

    array.push(wares);

    this.qpb.showBar();

    this.palletService
        .fromPalletToSideSaleCustom(this.palletService.site.barcode, this.palletService.pallet.barcode, array)
        .subscribe(
          (res: any) => this.handleSuccessRelocate(res, amount),
          (err: any) => this.handleError(err)
        );
  }

  private getBestBeforeDate(code: any): string {
    for (const item of this.palletService.pallet.waresSet){
      if (item.waresCode === code) {
        return item.bestbeforedate;
      }
    }

    return '';
  }

  private handleSuccessRelocate(data: any, amount: number): void {
    if (data.error === false) {
      this.successMsg = data.mes;
      this.changeData(amount);
    } else {
      this.handleError(data.mes);
    }
  }

  private changeData(amount: number): void {
    for (const item of this.waresSetForView) {
      if (item.waresCode === this.palletService.wares.data.code) {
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

  private checkExistance(barcode: any): number {
    let existance = 0;

    for (const item of this.waresSetForView) {
      if (item.waresCode === barcode) {
        existance = item.quantity - item.picking;
      }
    }

    return existance;
  }

  handleCalcInput(event: any): void {
    if (event.value > 0) {
      this.relocateWares(event.value);
    }
  }

  handleClickToReturn(): void {
    this.router.navigate(['pall'], {relativeTo: this.route.root});
  }
}
