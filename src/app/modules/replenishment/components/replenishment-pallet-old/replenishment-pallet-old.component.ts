import { Component, OnInit, ViewChild } from '@angular/core';
import { ReplenishmentComponent } from '../replenishment/replenishment.component';
import { MatBottomSheet, MatDialog, MatSnackBar, MatSnackBarRef } from '@angular/material';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ReplenishmentService } from '../../services/replenishment.service';
import { ResponseHandle, ComponentHandlers } from '../../../../helpers/handlers';
import { ReplenishmentOldestPalletComponent } from '../modals/replenishment-oldest-pallet/replenishment-oldest-pallet.component';
import { ReplenishmentWareConfirmComponent } from '../modals/replenishment-ware-confirm/replenishment-ware-confirm.component';
import { ReplenishmentPalletConfirmComponent } from '../modals/replenishment-pallet-confirm/replenishment-pallet-confirm.component';
import { ReplenishmentPalletFinalComponent } from '../modals/replenishment-pallet-final/replenishment-pallet-final.component';
import { Observable } from 'rxjs/Rx';
import { ReplenishmentWareActionsComponent } from '../modals/replenishment-ware-actions/replenishment-ware-actions.component';
import {CalcCommonComponent} from '../../../shared/components/calculator/calc-common/calc-common.component';

@ComponentHandlers()
@Component({
  selector: 'app-replenishment-pallet-old',
  templateUrl: './replenishment-pallet-old.component.html',
  styleUrls: ['./replenishment-pallet-old.component.css']
})
export class ReplenishmentPalletOldComponent implements OnInit {

  scannedSite: Object;
  scannedWare: Object;
  scannedPallet: Object;
  private taskWares: Array<Object>|null;
  private calcAmount: number;
  private _mode: 'rack'|'toCart'|'fromCart' = 'rack';
  modes: Array<Object> = [
    {value: 'rack', viewValue: 'На полку', icon: 'fa fa-plus-square'},
    {value: 'toCart', viewValue: 'В тележку', icon: 'fa fa-cart-arrow-down'},
    {value: 'fromCart', viewValue: 'Из тележки', icon: 'fa fa-cart-plus'}
  ];
  messages: Object = {
    NO_ADDRESS: 'Адрес Места продажи не задан в реалограмме.',
    NO_TASK: 'На данный товар нет задания на пополнение.',
    NEED_POSITION: 'Для пополнения отсканируйте ШК места продажи.',
    NEED_PALLET: 'Для перемещения на другой паллет отсканируйте ШК паллета',
  };
  dictWares: Object;
  dictSites: Object;
  arrWares: Array<Object>;
  private _taskData: Array<Object>;
  taskStatus = 'PERFORMED';
  private guid: string;
  private taskGuid: string;
  private pallet: string;
  private wares: Array<Object>;
  private handleMessage: MessageHandler;
  private snackBarRef: MatSnackBarRef<any>;

  @ViewChild(CalcCommonComponent)
  commonCalc: CalcCommonComponent;

  constructor(
    public parent: ReplenishmentComponent,
    public localService: ReplenishmentService,
    private router: Router,
    private route: ActivatedRoute,
    private barcodeService: BarcodeService,
    public dialog: MatDialog,
    public bottomSheet: MatBottomSheet,
    public snackBar: MatSnackBar,
  ) { }

  trClasses = (ware: Object, part: 'task'|'other' = 'task'): Object => part === 'task' ? {
    'custom-mat-background-primary': ware['quantity'] > 0 && ware['replenish'] === 0 && ware['rest'] > 0 && !ware['emergency'],
    'custom-mat-background-accent': ware['rest'] <= ware['replenish'] && ware['quantity'] > 0 && ware['replenish'] > 0,
    'custom-mat-background-amber': ware['replenish'] > 0 && ware['quantity'] > 0 && ware['rest'] > ware['replenish'] && !ware['emergency'],
    'custom-mat-background-warn': ware['emergency'] && ware['replenish'] === 0,
    'rest-cart': ware['restCart'] && ware['restCart'] > 0
  } : {
    'custom-mat-background-primary': ware['quantity'] > 0 && ware['replenish'] === 0 && ware['rest'] > 0 && !ware['emergency'],
    'custom-mat-background-accent': ware['rest'] <= ware['replenish'] && ware['quantity'] > 0 && ware['replenish'] > 0,
    'custom-mat-background-amber': ware['replenish'] > 0 && ware['quantity'] > 0 && ware['rest'] > ware['replenish'] && !ware['emergency'],
    'custom-mat-background-warn': ware['emergency'] && ware['replenish'] === 0,
    'rest-cart': ware['restCart'] && ware['restCart'] > 0
  };

  ngOnInit() {
    this.parent.backButton = true;
    this.getData();
  }

  get rbs() {
    return this.parent.rbs;
  }

  get cartWares() {
    return this.getCartDict(this.dictWares);
  }

  get cartSites() {
    return this.getCartDict(this.dictSites);
  }

  set taskData(value) {
    this._taskData = value;
    this.guid = value[0]['wares'][0]['replenishment']['guid'];
    this.taskGuid = value[0]['wares'][0]['task']['guid'];
    this.dictWares = {};
    this.pallet = value[0]['wares'][0]['object']['palletBarcode'];
    this.parent.header = 'Пополнение ' + this.pallet;
    this.handleMode();
  }

  get mode() {
    return this._mode;
  }

  set mode(value) {
    this._mode = value;
    this.handleMode();
  }

  private handleMode(): void {
    delete this.calcAmount;
    this.handleTaskData();
    switch (this._mode) {
      case 'rack':
        break;
      case 'toCart':
        /*this.arrWares = this.arrWares.filter(site => {
          const siteEl = site['wares'].filter(ware => ware['quantity'] > 0);
          return siteEl.length > 0 && (site['wares'] = siteEl);
        });*/
        break;
      case 'fromCart':
        this.arrWares = this.arrWares.filter(site => {
          const siteEl = site['wares'].filter(ware => ware['restCart'] > 0);
          return siteEl.length > 0 && (site['wares'] = siteEl);
        });
        break;
      default:
        break;
    }
    console.log(this.arrWares);
  }

  private getCartDict(dict: Object): Object {
    const result: Object = {};
    Object.keys(dict).forEach(key => {
      const el = dict[key].filter(ware => ware['restCart'] > 0);
      if (el.length > 0) {
        result[key] = el;
      }
    });
    return result;
  }

  private nullify(key: string | Array<string>): void {
    if (key instanceof Array) {
      key.forEach(k => this[k] && delete this[k]);
    } else {
      delete this[key];
    }
    this.handleMode();
    this.handleView();
  }

  setNulls(): void {
    delete this.calcAmount;
    delete this.scannedSite;
    delete this.scannedWare;
    delete this.scannedPallet;
    this.getData();
  }

  private sortByPosition(a, b): number {
    const a_val = a['sale']['position'] || 0;
    const b_val = b['sale']['position'] || 0;
    return ((!a_val || b_val < a_val) && 1) || ((!b_val || b_val > a_val) && -1) || 0;
  }

  private getData(): void {
    this.rbs.setDownloadScreen();
    this.localService.getData(true).subscribe(
      (res: Object) => this.handleGetData(res),
      (err: any) => this.handleMessage(err)
    );
  }

  @ResponseHandle()
  private handleGetData(ans: Object): void {
    if (ans['rows'].length > 0) {
      this.taskData = ans['rows'];
      this.getTask();
    } else {
      this.handleMessage('Отсутствуют паллеты для работы');
      this.parent.back();
    }
  }

  private handleTaskData() {
    this.wares = [];
    this.dictSites = {};
    this.dictWares = {};
    this.arrWares = this._taskData.map(dataValue => {
      let rest = 0;
      let empty = 0;
      let wares: Array<Object> = [];
      dataValue['wares'].forEach(sitesValue => {
        const waresObject: Object = {};
        sitesValue['wares'].forEach(waresValue => {
          // собираем массив дат изготовления
          if (!waresObject[waresValue['code']]) {
            waresObject[waresValue['code']] = {
              ...waresValue,
              object: sitesValue['object'],
              sale: dataValue['sale'],
              dates: [waresValue]
            };
          } else {
            waresObject[waresValue['code']]['dates'].push(waresValue);
            waresObject[waresValue['code']]['rest'] += waresValue['rest'];
            waresObject[waresValue['code']]['restPallet'] += waresValue['restPallet'];
            waresObject[waresValue['code']]['replenish'] += waresValue['replenish'];
          }
          if (!waresValue['action']) {
            rest += waresValue['rest'];
          } else {
            empty++;
          }
        });
        wares = Object.keys(waresObject).map((key) => {
          waresObject[key]['dates'].sort((a, b) => b['data'] - a['data']); // сортировка дат по убыванию
          if (this.dictWares[waresObject[key]['code']] || (this.dictWares[waresObject[key]['code']] = [])) {
            this.dictWares[waresObject[key]['code']].push(waresObject[key]);
          }
          return waresObject[key];
        }).sort((a, b) => b['rest'] - a['rest']);
      });
      this.dictSites[dataValue['sale']['positionBarcode']] = wares;
      this.wares = [...this.wares, ...wares];
      return {
        wares: wares,
        sale: dataValue['sale'],
        rest: rest,
        empty: empty
      };
    }).sort((a, b) => this.sortByPosition(a, b));
    console.log(this.arrWares); // TODO : remove this
    console.log(this.dictWares);
  }

  private getTask(): void {
    this.rbs.setDownloadScreen();
    this.localService.getTask(this.taskGuid).subscribe(
      (res: Object) => this.handleGetTask(res),
      (err: any) => this.handleMessage(err)
    );
  }

  @ResponseHandle()
  private handleGetTask(ans: Object): void {
    this.taskStatus = ans['status'];
    this.rbs.finalScreen();
    this.checkTaskStatus();
  }

  checkTaskStatus(): void {
    if (['SUSPENDED', 'PERFORMED'].indexOf(this.taskStatus) === -1) {
      this.handleMessage('Не допустимый статус задания');
      this.parent.back();
    }
  }

  onScan(value) {
    this.handleFind({value});
  }

  handleFind(event): void {
    if (event['value']) {
      this.rbs.setDownloadScreen();
      this.barcodeService.identifyBarcode(event['value']).subscribe(
        (res: Object) => this.handleIdentifyBarcode(res),
        (err: any) => this.handleMessage(err)
      );
    } else {
      this.handleMessage('Введите код');
    }
  }

  @ResponseHandle()
  handleIdentifyBarcode(ans: Object): void {
    switch (ans['barcodetype']) {
      case 'WARES':
        if (this.scannedWare && this.scannedWare['data']['code'] !== ans['data']['code']) {
          delete this.scannedWare;
          delete this.scannedSite;
          this.handleMode();
        }
        this.scannedWare = ans;
        this.handleView();
        if (this.mode !== 'toCart' && (!this.taskWares || this.taskWares.filter(ware => ware['quantity'] > 0).length === 0)) {
          this.showMessages(['NO_TASK', 'NEED_POSITION', 'NEED_PALLET']);
        } else {
          this.invokeCalc();
        }
        break;
      case 'SITE':
        if (this.scannedSite && this.scannedSite['data']['sitecode'] !== ans['data']['sitecode']) {
          delete this.scannedSite;
          this.handleMode();
        }
        this.scannedSite = ans;
        this.handleView();
        if (this.scannedWare && !this.calcAmount) {
          this.checkOldestPallet()
        } else if (this.taskWares && this.taskWares.length <= 1) {
          this.handleCalcInput({value: this.calcAmount});
        }
        break;
      case 'PALLET':
        this.scannedPallet = ans;
        if ((!this.taskWares || this.taskWares.length === 0) && this.scannedWare) {
          if (this.calcAmount) {
            this.handleCalcInput({value: this.calcAmount});
          } else {
            this.invokeCalc();
          }
        }
        break;
      default:
        this.handleMessage('Не верный тип штрихкода');
        break;
    }
    this.rbs.finalScreen();
  }

  private handleView(): void {
    if (this.scannedSite || this.scannedWare) {
      this.taskWares = [];
      this.arrWares = this.arrWares.filter(site => {
        if (this.scannedWare) {
          site['wares'] = site['wares'].filter(ware => this.scannedWare['data']['code'] === ware['code']);
        }
        return site['wares'].length > 0 &&
          (!this.scannedSite || site['sale']['positionBarcode'] === this.scannedSite['barcode']) &&
          (this.taskWares = [...this.taskWares, ...site['wares']]);
      });
      if (this._mode === 'fromCart' && this.taskWares.length === 0) {
        this.taskWares = null;
      }
      if (this.scannedSite && !this.scannedWare && (!this.taskWares || this.taskWares.length === 0)) {
        this.nullify('scannedSite');
      }
    }
  }

  private invokeCalc(ware = this.scannedWare['data']): void {
    const messages: Array<string> = [];
    this.taskWares.forEach(w => w['sale']['positionBarcode'] && messages.push(w['sale']['position'] + ' - ' + w['rest']));
    this.showMessage(messages.join('\r\n'));
    const key = this._mode === 'fromCart' ? 'restCart' : 'rest';
    const rest = (this.taskWares.length > 0 && (this.taskWares[0][key] || this.taskWares[0]['restPallet'])) || 0;
    this.commonCalc.showModal(ware, rest, true);
  }

  handleCalcInput(event): void {
    if (this.snackBarRef) {
      this.snackBarRef.dismiss();
    }
    this.calcAmount = event['value'];
    switch (this.taskWares.length) {
      case 0:
        if (!this.scannedSite && !this.scannedPallet) {
          this.showMessages(['NO_TASK', 'NEED_POSITION', 'NEED_PALLET']);
        } else  if (this.scannedSite) {
          this.replenish();
        } else  if (this.scannedPallet) {
          this.moveWareToPallet(this.calcAmount);
        }
        break;
      case 1:
        const ware = this.taskWares[0];
        if (this.scannedWare && this.scannedPallet && this.calcAmount) {
          this.moveWareToPallet(this.calcAmount);
        } else if (!ware['sale']['positionBarcode'] && !this.scannedSite) {
          this.showMessages(['NO_ADDRESS', 'NEED_POSITION', 'NEED_PALLET']);
        } else {
          this.replenish();
        }
        break;
      default:
        this.showMessages(['NEED_POSITION']);
        break;
    }
  }

  handleCalcCancel(): void {
    if (this.snackBarRef) {
      this.snackBarRef.dismiss();
    }
    delete this.scannedWare;
    delete this.scannedSite;
    this.handleMode();
    this.handleView();
  }

  private showMessages(messages: Array<string>, type: MessageType = 'warn'): void {
    this.handleMessage(messages.map(mes => this.messages[mes] || '').join(' '), type);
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
      if (ans['pallets'].length > 0) {
        const pallet = ans['pallets'].find((item) => {
          return item['barcode'] === this.pallet;
        });
        if (pallet) {
          this.invokeCalc();
        } else {
          const dialog = this.dialog.open(ReplenishmentOldestPalletComponent, {
            data: {
              pallets: ans['pallets'],
              replenishAction: !!pallet,
            }
          });
          dialog.afterClosed().subscribe(action => {
            if (action === 'replenish') {
              this.invokeCalc();
            } else if (action === 'task') {
              this.rbs.setDownloadScreen();
              this.localService.createReplenishmentTask([this.scannedWare['barcode']]).subscribe(
                (res: Object) => this.handleCreateReplenishmentTask(res),
                (err: any) => this.handleMessage(err)
              );
            }
          });
        }
      }
    } else {
      this.handleMessage(ans['mes']);
      this.invokeCalc();
    }
  }

  @ResponseHandle()
  private handleCreateReplenishmentTask(ans: Object): void {
    this.handleMessage('Задание создано', 'success');
    delete this.scannedWare;
    delete this.scannedSite;
    this.getData();
  }

  private replenish(): void {
    if (this._mode === 'toCart') {
      const params: Object = {
        waresBarcode: this.scannedWare['barcode'],
        waresCount: this.calcAmount,
        waresSource: this.pallet,
      };
      this.replenishmentCart(params);
    } else {
      if (this._mode === 'fromCart' && this.calcAmount > this.taskWares[0]['restCart']) {
        delete this.calcAmount;
        this.handleMessage('Указано товара больше, чем в тележке');
      } else {
        if (this.taskWares.length > 0) {
          if (this.calcAmount > this.taskWares[0]['rest']) {
            console.log('Сверка реалограммы');
            this.prepareReplenishment('REPLENISH');
          } else if (this.calcAmount < this.taskWares[0]['rest']) {
            const dialog = this.dialog.open(ReplenishmentWareConfirmComponent, {
              data: this.taskWares[0],
              disableClose: true
            });
            dialog.afterClosed().subscribe(action => {
              if (action === 'EMPTYPALLET') {
                console.log('create task inventory');
              }
              this.prepareReplenishment(action);
            });
          } else {
            this.prepareReplenishment('REPLENISH');
          }
        } else {
          this.prepareReplenishment('REPLENISH');
        }
      }
    }
  }

  private prepareReplenishment(action: string): void {
    const params: Object = {
      waresBarcode: this.scannedWare['barcode'],
      waresCount: (this.calcAmount || 0) + ((this.taskWares[0] && this.taskWares[0]['replenish']) || 0),
      fromCart: this._mode === 'fromCart' ? this.calcAmount : 0,
      waresSource: this.pallet,
      waresReceiver: this.scannedSite ? this.scannedSite['barcode'] : this.taskWares[0]['sale']['positionBarcode'],
      cart: false,
      action: action
    };
    this.makeReplenishment(params);
  }

  private replenishmentCart(params: Object): void {
    this.rbs.setDownloadScreen();
    this.localService.replenishmentCart(this.guid, params).subscribe(
      (res: Object) => this.handleReplenishmentCart(res),
      (err: any) => this.handleMessage(err)
    );
  }

  @ResponseHandle()
  private handleReplenishmentCart(ans: Object): void {
    delete this.scannedWare;
    delete this.scannedSite;
    delete this.scannedPallet;
    this.getData();
  }

  private makeReplenishment(params: Object): void {
    this.rbs.setDownloadScreen();
    this.localService.makeReplenishment(this.guid, params).subscribe(
      (res: Object) => this.handleMakeReplenishment(res),
      (err: any) => this.handleMessage(err)
    );
  }

  @ResponseHandle()
  private handleMakeReplenishment(ans: Object): void {
    delete this.scannedWare;
    this.getData();
  }

  private moveWareToPallet(amount): void {
    const params = {
      barcode: this.pallet,
      typeChanging: 'relocate',
      replenishment: this._mode === 'fromCart' ? this.guid : null,
      waresSet: [
        {
          customAmount: amount,
          WCODE: this.scannedWare['data']['code'],
          selectedPallet: this.scannedPallet['data']['barcode']
        }
      ]
    };
    this.localService.palletChange(params).subscribe(
      (res: any) => this.handlePalletChange(res),
      (err: any) => this.handleMessage(err)
    );
  }

  @ResponseHandle()
  private handlePalletChange(ans: Object): void {
    this.handleMessage('Товар успешно перемещен на паллет', 'success');
    delete this.scannedPallet;
    delete this.scannedWare;
    this.getData();
  }

  setTaskStatus(status = 'PERFORMED', getData = false): void {
    const params: Object = {status: status};
    this.rbs.setDownloadScreen();
    this.localService.setTaskStatus(this.taskGuid, params).subscribe(
      (res: Object) => {
        if (!res['error']) {
          this.taskStatus = status;
          this.rbs.finalScreen();
          if (this.taskStatus === 'DONE') {
            this.parent.back();
          }
          if (getData) {
            this.getData();
          }
        } else {
          this.handleMessage(res['mes']);
        }
      },
      (err: any) => this.handleMessage(err)
    );
  }

  end(): void {
    if (Object.keys(this.cartWares).length > 0) {
      this.handleMessage('В тележке еще есть товары');
    } else if (this.localService.auth['isMerch']) {
      this.setTaskStatus('DONE');
    } else {
      const corruptedWaresObject: Object = {};
      Object.keys(this.dictWares).forEach(code => {
        this.dictWares[code].forEach(ware => {
          if (!ware['action']) {
            if (!corruptedWaresObject[ware['code']]) {
              corruptedWaresObject[ware['code']] = {
                code: ware['code'],
                name: ware['name'],
                quantity: ware['quantity'],
                replenish: ware['replenish'],
                action: 'REPLENISH',
                positions: [
                  {
                    sale: ware['sale'],
                    object: ware['object'],
                    rest: ware['rest'],
                    replenish: ware['replenish']
                  }
                ]
              };
            } else {
              corruptedWaresObject[ware['code']]['replenish'] += ware['replenish'];
              corruptedWaresObject[ware['code']]['positions'].push({
                ...ware['sale'],
                ...{
                  rest: ware['rest'],
                  replenish: ware['replenish']
                }
              });
            }
          }
        });
      });
      const dialogs: Array<Observable<any>> = [];
      const corruptedWares: Array<any> = [];
      let final = true;
      Object.keys(corruptedWaresObject).forEach((key) => {
        const ware = corruptedWaresObject[key];
        if (ware['quantity'] > ware['replenish']) {
          dialogs.push(Observable.create((observer) => {
            if (final) {
              const dialog = this.dialog.open(ReplenishmentPalletConfirmComponent, {
                data: ware,
                disableClose: true
              });
              dialog.afterClosed().subscribe(
                (res) => {
                  if (res) {
                    observer.next(ware);
                  } else {
                    observer.error();
                  }
                  observer.complete();
                }
              )
            } else {
              observer.error();
              observer.complete();
            }
          }));
        }
      });
      if (dialogs.length > 0) {
        Observable.concat(...dialogs).subscribe(
          (res: any) => {
            res['positions'].forEach((position) => {
              const params: Object = {
                waresBarcode: res['code'],
                waresCount: position['replenish'],
                waresSource: position['object']['palletBarcode'],
                waresReceiver: position['sale']['positionBarcode'],
                cart: false,
                action: res['action'],
              };
              corruptedWares.push(this.localService.makeReplenishment(this.guid, params));
            });
          },
          (err: any) => {
            final = false;
          },
          () => {
            this.rbs.setDownloadScreen();
            Observable.forkJoin(...corruptedWares).subscribe(
              (ans: Object) => {
                if (ans['error']) {
                  this.handleMessage(ans['mes']);
                  final = false;
                }
              },
              (err: any) => {
                this.handleMessage(err);
                final = false;
              },
              () => {
                this.rbs.finalScreen();
                if (final) {
                  this.final();
                }
              }
            );
          }
        )
      } else {
        this.final();
      }
    }
  }

  private final(): void {
    const dialog = this.dialog.open(ReplenishmentPalletFinalComponent, {
      data: [this.pallet],
      disableClose: true
    });
    dialog.afterClosed().subscribe(
      (lift) => {
        if (lift) {
          const pallets = [];
          const params: Object = {
            type: 'palletLifting',
            palletBarcode: this.pallet,
          };
          this.parent.rbs.setDownloadScreen();
          this.parent.localService.makeNewTask(params).subscribe(
            (ans: Object) => {
              if (!ans['error']) {
                this.setTaskStatus('DONE');
              } else {
                this.handleMessage(ans['mes']);
              }
            },
            (err: any) => this.handleMessage(err)
          );
        } else {
          this.setTaskStatus('DONE')
        }
      }
    );
  }

  openWareActions(ware: Object): void {
    if (ware['quantity'] > 0) {
      const bottomSheet = this.bottomSheet.open(ReplenishmentWareActionsComponent, {
        data: ware
      });
      bottomSheet.afterDismissed().subscribe(action => {
        if (action) {
          const params: Object = {
            waresBarcode: ware['code'],
            waresCount: ware['replenish'],
            fromCart: 0,
            waresSource: this.pallet,
            waresReceiver: ware['sale']['positionBarcode'],
            cart: false,
            action: action
          };
          this.makeReplenishment(params);
        }
      });
    }
  }

  private showMessage(message: string, config = {}): void {
    if (message.length > 0) {
      this.snackBarRef = this.snackBar.open(message, 'Ок', {
        duration: 0,
        verticalPosition: 'bottom',
        ...config
      });
    }
  }
}
