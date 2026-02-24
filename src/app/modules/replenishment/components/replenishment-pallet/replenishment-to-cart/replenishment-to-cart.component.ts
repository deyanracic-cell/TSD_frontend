import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Observable, Subscription } from 'rxjs';
import { ReplenishmentTask, ReplenishmentWare } from '../../../models/replenishment.models';
import { ReplenishmentTaskStore } from '../../../stores/replenishment-task.store';
import { fromMobx } from '../../../../../helpers/from-mobx';
import { MatSnackBar } from '@angular/material';
import { ReplenishmentPalletComponent } from '../replenishment-pallet.component';
import { ComponentHandlers } from '../../../../../helpers/handlers';
import { CalculatorForPieceComponent } from '../../../../shared/components/calculator/modal/for-piece/calculator.component';
import { CalculatorForBoxComponent } from '../../../../shared/components/calculator/modal/for-box/calculator.component';
import { CalculatorForWeightComponent } from '../../../../shared/components/calculator/modal/for-weight/calculator.component';
import { CalculatorForBoxWeightComponent } from '../../../../shared/components/calculator/modal/for-box-weight/calculator.component';
import { ReplenishmentService } from '../../../services/replenishment.service';
import { BarcodeService } from '../../../../shared/services/barcode.service';
import { NewBarcodeTypes } from '../../../../../models/barcode-types.model';
import { Message } from '../../../models/enums';
import {CalcCommonComponent} from '../../../../shared/components/calculator/calc-common/calc-common.component';

@ComponentHandlers()
@Component({
  selector: 'app-replenishment-to-cart',
  templateUrl: './replenishment-to-cart.component.html',
  styleUrls: ['./replenishment-to-cart.component.css']
})
export class ReplenishmentToCartComponent implements OnInit, OnDestroy {

  scannedSite: Object;
  scannedWare: Object;
  calcAmount: number;
  handleMessage: MessageHandler;
  task: ReplenishmentTask;
  task$: Observable<ReplenishmentTask>;
  taskSubscription: Subscription;
  wares: ReplenishmentWare[];
  wares$: Observable<any>;
  waresSubscription: Subscription;

  // FIXME
  @ViewChild(CalcCommonComponent)
  commonCalc: CalcCommonComponent;

  constructor(
    private taskStore: ReplenishmentTaskStore,
    public snackBar: MatSnackBar,
    public parent: ReplenishmentPalletComponent,
    private localService: ReplenishmentService,
    private barcodeService: BarcodeService,
  ) {
    this.task$ = fromMobx(() => taskStore.replenishmentTask);
    this.wares$ = fromMobx(() => taskStore.replenishmentWares);
  }

  get rbs() {
    return this.parent.rbs;
  }

  get showMessage() {
    return this.parent.showMessage;
  }
  get dismiss() {
    return this.parent.dismiss;
  }

  ngOnInit() {
    this.taskSubscription = this.task$.subscribe(task => {
      this.task = task;
      this.setNulls();
    });
    this.waresSubscription = this.wares$.subscribe(wares => wares && (this.wares = wares));
  }

  ngOnDestroy() {
    this.taskSubscription.unsubscribe();
    this.waresSubscription.unsubscribe();
  }

  // TODO: FIXME
  setNulls(keys: Array<string>|string = ['scannedSite', 'scannedWare', 'scannedPallet']): void {
    let update = false;
    if (keys instanceof Array) {
      keys.forEach(key => update = this.nullify(key, update));
    } else {
      update = this.nullify(keys);
    }
    this.nullify('replenishmentAction');
    if (update) {
      this.handleView();
    }
  }

  private nullify(key, update = false): boolean {
    delete this[key];
    if (key === 'scannedWare') {
      delete this['calcAmount'];
    }
    return update || ['scannedSite', 'scannedWare'].some(k => k === key);
  }

  handleView(): void {
    this.dismiss();
    const ware = this.scannedWare;
    const site = (this.scannedSite && this.task.dictSites[this.scannedSite['data']['sitename']]) ?
      this.scannedSite : null;
    if (ware || site) {
      this.taskStore.setFilter(
        (taskWare: ReplenishmentWare) =>
          (!ware || ware['data']['code'] === taskWare.code) &&
          (!site || site['data']['sitename'] === taskWare.sale.position)
      );
    } else {
      this.taskStore.setFilter();
    }
  }

  onScan(value) {
    this.handleFind({value});
  }

  handleFind(event): void {
    this.rbs.setDownloadScreen();
    this.barcodeService.identifyBarcode(event['value']).subscribe(
      (res: Object) => this.handleIdentifyBarcode(res),
      err => this.handleMessage(err)
    );
  }

  handleIdentifyBarcode(ans: Object): void {
    this.rbs.finalScreen();
    switch (ans['barcodetype']) {
      case NewBarcodeTypes.wares:
        this.scannedWare = ans;
        break;
      case NewBarcodeTypes.site:
        this.scannedSite = ans;
        break;
      default:
        this.handleMessage(Message.WRONG_BARCODE);
        break;
    }
    this.handleView();
    this.handleScan(ans);
  }

  private handleScan(scannedItem: Object): void {
    switch (scannedItem['barcodetype']) {
      case NewBarcodeTypes.wares:
        this.invokeCalc(this.wares.length ? (this.wares[0].rest) - this.wares[0].restCart : 0);
        break;
      default:
        break;
    }
  }

  invokeCalc(rest = 0, ware = this.scannedWare && this.scannedWare['data']): void {
    this.showMessage(
      Message.HINT_POSITION
        .replace('{position}', this.wares.length ? this.wares[0].sale.position : '')
        .replace('{rest}', this.wares.length ? this.wares[0].rest.toString() : '')
        .replace('{restPallet}', this.wares.length ? this.wares[0].restPallet.toString() : ''),
      {verticalPosition: 'bottom'}
    );
    this.commonCalc.showModal(ware, rest, true);
  }

  handleCalcInput(event): void {
    const params: Object = {
      waresBarcode: this.scannedWare['barcode'],
      waresCount: event['value'],
      waresSource: this.task.pallet,
    };
    this.taskStore.replenishmentCart(params);
  }

  handleCalcCancel(): void {
    this.setNulls();

  }
  openWareActions(ware: ReplenishmentWare): void {}
}
