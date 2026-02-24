import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ReplenishmentService } from '../../../services/replenishment.service';
import { ComponentHandlers, ResponseHandle } from '../../../../../helpers/handlers';
import { ReplenishmentPalletComponent } from '../replenishment-pallet.component';
import { ReplenishmentWareActionsComponent } from '../../modals/replenishment-ware-actions/replenishment-ware-actions.component';
import { MatBottomSheet, MatDialog, MatSnackBar } from '@angular/material';
import { Observable, Subscription } from 'rxjs';
import { ReplenishmentTask, ReplenishmentWare } from '../../../models/replenishment.models';
import { ReplenishmentTaskStore } from '../../../stores/replenishment-task.store';
import { fromMobx } from '../../../../../helpers/from-mobx';
import { BarcodeService } from '../../../../shared/services/barcode.service';
import { Message, ReplenishmentAction } from '../../../models/enums';
import { NewBarcodeTypes } from '../../../../../models/barcode-types.model';
import { ReplenishmentWareConfirmComponent } from '../../modals/replenishment-ware-confirm/replenishment-ware-confirm.component';
import { ReplenishmentOldestPalletComponent } from '../../modals/replenishment-oldest-pallet/replenishment-oldest-pallet.component';
import {CalcCommonComponent} from '../../../../shared/components/calculator/calc-common/calc-common.component';

@ComponentHandlers()
@Component({
  selector: 'app-replenishment-to-rack',
  templateUrl: './replenishment-to-rack.component.html',
  styleUrls: ['./replenishment-to-rack.component.css']
})
export class ReplenishmentToRackComponent implements OnInit, OnDestroy {

  handleMessage: MessageHandler;

  scannedSite: Object;
  scannedWare: Object;
  scannedPallet: Object;
  calcAmount: number;
  replenishmentAction: 'replenish'|'moveToPallet'|'checkOldestWare';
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
    private localService: ReplenishmentService,
    public parent: ReplenishmentPalletComponent,
    public bottomSheet: MatBottomSheet,
    private taskStore: ReplenishmentTaskStore,
    private barcodeService: BarcodeService,
    public snackBar: MatSnackBar,
    public dialog: MatDialog,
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

  ngOnInit() {
    // this.arrWares = this.palletService.arrWares;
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

  handleView(): void {
    this.dismiss();
    const ware = this.scannedWare;
    const site = (
      this.scannedSite &&
      (!ware ||
        (this.task.dictWares[ware['data']['code']] &&
          this.task.dictWares[ware['data']['code']].some(
            w => w['sale']['position'] === this.scannedSite['data']['sitename']
          )
        )
      )
    ) ? this.scannedSite : null;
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

  @ResponseHandle()
  private handleIdentifyBarcode(ans: Object): void {
    this.rbs.finalScreen();
    switch (ans['barcodetype']) {
      case NewBarcodeTypes.wares:
        this.scannedWare = ans;
        break;
      case NewBarcodeTypes.pallet:
        this.scannedPallet = ans;
        delete this.scannedSite;
        break;
      case NewBarcodeTypes.site:
        this.scannedSite = ans;
        delete this.scannedPallet;
        break;
      default:
        this.handleMessage(Message.WRONG_BARCODE);
        break;
    }
    this.handleView();
    this.handleScan(ans);
  }

  handleScan(scannedItem: Object): void {
    switch (scannedItem['barcodetype']) {
      case NewBarcodeTypes.wares:
        // if in replenishment task
        const taskWares: ReplenishmentWare[] = this.wares.filter(ware => ware.rest);
        this.replenishmentAction = 'replenish';
        switch (taskWares.length) {
          case 0:
            /*// no position
            if (!this.scannedSite) {
              this.showMessage([Message.NO_ADDRESS, Message.NEED_POSITION]);
              this.invokeCalc(taskWares[0].rest);
            } else {
              this.invokeCalc(taskWares[0].rest);
            }*/
            // not in task
            this.showMessage([Message.NO_TASK, Message.NEED_POSITION, Message.NEED_PALLET]);
            break;
          case 1:
            this.showMessage(Message.HINT_POSITION
                .replace('{position}', taskWares[0].sale.position || 'Не определено')
                .replace('{rest}', taskWares[0].rest.toString())
                .replace('{restPallet}', taskWares[0].restPallet.toString()),
              { duration: 0, verticalPosition: 'bottom' }
            );
            if (!taskWares[0].sale.positionBarcode) {
              this.replenishmentAction = null;
            }
            this.invokeCalc(taskWares[0].rest);
            break;
          default:
            this.showMessage(taskWares.map(ware => Message.HINT_POSITION
                .replace('{position}', ware.sale.position)
                .replace('{rest}', ware.rest.toString())
                .replace('{restPallet}', ware.restPallet.toString())),
              { duration: 0, verticalPosition: 'bottom' },
            );
            this.invokeCalc(taskWares[0].rest);
            break;
        }
        break;
      case NewBarcodeTypes.site:
        if (this.scannedWare) {
          if (this.scannedSite['data']['storage'] === 'BOX') {
            if (this.calcAmount) {
              this.replenishmentAction = 'moveToPallet';
              this.handleCalcInput();
            } else {
              this.replenishmentAction = 'moveToPallet';
              this.invokeCalc(this.wares.length ? this.wares[0].restPallet : 0)
            }
          } else {
            this.replenishmentAction = 'replenish';
            if (this.calcAmount) {
              this.handleCalcInput();
            } else {
              this.checkOldestPallet();
            }
          }
        }
        break;
      case NewBarcodeTypes.pallet:
        if (this.scannedWare) {
          if (this.calcAmount) {
            this.replenishmentAction = 'moveToPallet';
            this.handleCalcInput();
          } else {
            this.replenishmentAction = 'moveToPallet';
            this.invokeCalc(this.wares.length ? this.wares[0].restPallet : 0);
          }
        } else {
          this.setNulls('scannedPallet');
        }
        break;
    }
  }

  private checkOldestPallet(): void {
    this.rbs.setDownloadScreen();
    this.localService.getOldestPallet(this.scannedWare['barcode']).subscribe(
      (res: Object) => this.handleOldestPallet(res),
      (err: any) => this.handleMessage(err)
    );
  }

  private handleOldestPallet(ans: Object): void {
    if (!ans['error']) {
      this.rbs.finalScreen();
      if (ans['pallets'].length) {
        const pallet = ans['pallets'].find((item) => {
          return item['barcode'] === this.task.pallet;
        });
        if (pallet) {
          this.invokeCalc(this.wares[0] ? this.wares[0].restPallet : 0);
        } else {
          const dialog = this.dialog.open(ReplenishmentOldestPalletComponent, {
            data: {
              pallets: ans['pallets'],
              replenishAction: !!pallet,
            }
          });
          dialog.afterClosed().subscribe(action => {
            if (action === 'replenish') {
              this.invokeCalc(this.wares.length ? (this.wares[0].rest || this.wares[0].restPallet) : 0);
            } else if (action === 'task') {
              this.rbs.setDownloadScreen();
              this.localService.createReplenishmentTask([this.scannedWare['barcode']]).subscribe(
                (res: Object) => this.handleCreateReplenishmentTask(res),
                (err: any) => this.handleMessage(err)
              );
            } else {
              this.setNulls();
            }
          });
        }
      } else {
        this.invokeCalc(this.wares[0] ? this.wares[0].restPallet : 0);
      }
    } else {
      this.handleMessage(ans['mes']);
      this.invokeCalc(this.wares[0] ? this.wares[0].restPallet : 0);
    }
  }

  @ResponseHandle()
  private handleCreateReplenishmentTask(ans: Object): void {
    this.handleMessage('Задание создано', 'success');
    this.taskStore.getTask();
  }

  invokeCalc(rest = 0, ware = this.scannedWare && this.scannedWare['data']): void {
    this.commonCalc.showModal(ware, rest, true);
  }

  handleCalcInput(event = {value: this.calcAmount}): void {
    this.calcAmount = event['value'];
    switch (this.replenishmentAction) {
      case 'replenish':
        if (this.wares.length) {
          const ware: ReplenishmentWare = this.wares[0];
          const site_code = this.scannedSite ? this.scannedSite['barcode'] : ware.sale.positionBarcode;
          if (ware.rest > this.calcAmount) {
            const dialog = this.dialog.open(ReplenishmentWareConfirmComponent, {
              data: {...this.wares[0], calcAmount: this.calcAmount},
              disableClose: true
            });
            dialog.afterClosed().subscribe((action: ReplenishmentAction|null|false) => {
              if (action !== false) {
                if (action === ReplenishmentAction.empty_pallet) {
                  console.log('create task inventory');
                }
                this.prepareReplenishment(action, site_code);
              } else {
                this.setNulls();
              }
            })
          } else if (ware.rest < this.calcAmount) {
            console.log('create realogram checking');
            this.prepareReplenishment(ReplenishmentAction.replenish, site_code);
          } else {
            this.prepareReplenishment(ReplenishmentAction.replenish, site_code);
          }
        } else {
          this.prepareReplenishment(ReplenishmentAction.replenish);
        }
        break;
      case 'moveToPallet':
        if (this.scannedPallet) {
          this.moveWareToPallet(this.calcAmount);
        } else {
          this.moveWareToBox(this.calcAmount);
        }
        break;
    }
  }

  handleCalcCancel(): void {
    this.dismiss();
    this.setNulls();
  }

  prepareReplenishment(
    action: ReplenishmentAction|null,
    site_code?: string
  ): void {
    const receiver = site_code || this.scannedSite['barcode'];
    const wares: ReplenishmentWare[] = this.wares.filter(
      ware =>
        ware.sale.positionBarcode === receiver.toUpperCase()
    );
    const amount = this.calcAmount + (wares.length ? wares[0].replenish : 0);
    const params: Object = {
      waresBarcode: this.scannedWare['data']['code'],
      waresCount: amount,
      fromCart: 0,
      waresSource: this.task.pallet,
      waresReceiver: receiver,
      cart: false,
      action: action,
      replenishmentCount: this.calcAmount,
    };
    this.setNulls();
    this.taskStore.makeReplenishment(params);
  }

  private moveWareToPallet(amount): void {
    const params = {
      barcode: this.task.pallet,
      typeChanging: 'relocate',
      replenishment: null,
      waresSet: [
        {
          customAmount: amount,
          WCODE: this.scannedWare['data']['code'],
          selectedPallet: this.scannedPallet['data']['barcode']
        }
      ]
    };
    this.taskStore.moveWareToPallet(params);
  }

  private moveWareToBox (amount): void {
    const params = {
      mpbarcode: this.scannedSite['barcode'],
      palletbarcode: this.task.pallet,
      waresSet: [
        {
          scannedBarcode: '',
          WCODE: this.scannedWare['data']['code'],
          WNAME: this.scannedWare['data']['name'],
          customAmount: amount,
          bestbeforedate: ''
        }
      ]
    };
    this.taskStore.moveWareToBox(params)
  }

  openWareActions(ware: ReplenishmentWare): void {
    if (ware['quantity'] > 0) {
      const bottomSheet = this.bottomSheet.open(ReplenishmentWareActionsComponent, {
        data: ware
      });
      bottomSheet.afterDismissed().subscribe(action => {
        if (action) {
          const params: Object = {
            waresBarcode: ware.code,
            waresCount: ware.replenish,
            fromCart: 0,
            waresSource: this.task.pallet,
            waresReceiver: ware.sale.positionBarcode,
            cart: false,
            action: action
          };
          this.taskStore.makeReplenishment(params);
        }
      });
    }
  }

}
