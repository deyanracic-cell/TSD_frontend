import { Component, OnDestroy, OnInit } from '@angular/core';
import { ReplenishmentComponent } from '../replenishment/replenishment.component';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { ReplenishmentService } from '../../services/replenishment.service';
import { ComponentHandlers } from '../../../../helpers/handlers';
import { Observable, Subscription, concat, forkJoin } from 'rxjs';
import { ReplenishmentPalletConfirmComponent } from '../modals/replenishment-pallet-confirm/replenishment-pallet-confirm.component';
import { ReplenishmentPalletFinalComponent } from '../modals/replenishment-pallet-final/replenishment-pallet-final.component';
import { MatDialog, MatSnackBar, MatSnackBarRef, MatSnackBarConfig } from '@angular/material';
import { ReplenishmentTaskStore } from '../../stores/replenishment-task.store';
import { fromMobx } from '../../../../helpers/from-mobx';
import { TaskStatus } from '../../../../models/task-status';
import { ReplenishmentTask } from '../../models/replenishment.models';
import { Message, ReplenishmentAction } from '../../models/enums';

@ComponentHandlers()
@Component({
  selector: 'app-replenishment-pallet',
  templateUrl: './replenishment-pallet.component.html',
  styleUrls: ['./replenishment-pallet.component.css']
})
export class ReplenishmentPalletComponent implements OnInit, OnDestroy {
  private _mode: 'to-rack'|'to-cart'|'from-cart'|string = 'to-rack';
  modes: Array<Object> = [
    {value: 'to-rack', viewValue: 'На полку', icon: 'fa fa-plus-square'},
    {value: 'to-cart', viewValue: 'В тележку', icon: 'fa fa-cart-arrow-down'},
    {value: 'from-cart', viewValue: 'Из тележки', icon: 'fa fa-cart-plus'}
  ];
  private loading$: Observable<any>;
  private loadingSubscription: Subscription;
  private status$: Observable<any>;
  private statusSubscription: Subscription;
  task: ReplenishmentTask;
  task$: Observable<ReplenishmentTask>;
  taskSubscription: Subscription;
  taskStatus: string;
  private error$: Observable<any>;
  private errorSubscription: Subscription;
  private routerSubscription: Subscription;
  private handleMessage: MessageHandler;
  snackBarRef: MatSnackBarRef<any>;
  TaskStatus = TaskStatus;

  constructor(
    public parent: ReplenishmentComponent,
    public localService: ReplenishmentService,
    private router: Router,
    private route: ActivatedRoute,
    public dialog: MatDialog,
    private taskStore: ReplenishmentTaskStore,
    public snackBar: MatSnackBar,
  ) {
    this.loading$ = fromMobx(() => taskStore.loading);
    this.status$ = fromMobx(() => taskStore.taskStatus);
    this.error$ = fromMobx(() => taskStore.error);
    this.task$ = fromMobx(() => taskStore.replenishmentTask);
    this.routerSubscription = this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        const url = event.url.split('?')[0].split('/');
        if (url[url.length - 2] === 'pallet') {
          this._mode = url[url.length - 1];
        }
      }
    })
  }

  ngOnInit() {
    this.parent.backButton = '/tasks';
    this.taskStore.getTask();
    this.loadingSubscription = this.loading$.subscribe(loading => loading ? this.rbs.setDownloadScreen() : this.rbs.finalScreen());
    this.statusSubscription = this.status$.subscribe(status => {
      if (status) {
        this.checkTaskStatus(status);
      }
    });
    this.taskSubscription = this.task$.subscribe(task => {
      if (task) {
        this.task = task;
        this.parent.header = 'Пополнение ' + task.pallet;
      }
    });
    this.errorSubscription = this.error$.subscribe(error => error && this.handleMessage(error['message'], error['type']));
  }

  ngOnDestroy() {
    this.loadingSubscription.unsubscribe();
    this.statusSubscription.unsubscribe();
    this.errorSubscription.unsubscribe();
    this.routerSubscription.unsubscribe();
    this.taskSubscription.unsubscribe();
  }

  get rbs() {
    return this.parent.rbs;
  }

  get mode() {
    return this._mode;
  }

  set mode(value) {
    this._mode = value;
    this.handleMode();
  }

  private handleMode(): void {
    this.router.navigate([this.mode], {relativeTo: this.route});
  }

  private checkTaskStatus(currentStatus): void {
    if (![TaskStatus.suspended, TaskStatus.performed].some(status => currentStatus === status)) {
      this.handleMessage('Не допустимый статус задания');
      this.router.navigate(['replenishment'], {relativeTo: this.route.root});
    } else if (currentStatus === TaskStatus.done) {
      this.parent.back();
    } else {
      this.taskStatus = currentStatus;
    }
  }

  setTaskStatus(status: TaskStatus) {
    this.taskStore.setTaskStatus(status, true)
  }

  end(): void {
    if (this.task.wares.filter(ware => ware.restCart).length) {
      this.handleMessage(Message.WARES_IN_CART);
    } else if (this.localService.auth['isMerch']) {
      this.taskStore.setTaskStatus(TaskStatus.done);
    } else {
      const corruptedWaresObject: Object = {};
      this.task.wares.forEach(ware => {
        if (!ware.action || ware.action === ReplenishmentAction.replenish) {
          if (!corruptedWaresObject[ware.code]) {
            corruptedWaresObject[ware.code] = {
              code: ware.code,
              name: ware.name,
              quantity: ware.quantity,
              replenish: ware.replenish,
              rest: ware.rest,
              action: 'REPLENISH',
              positions: [
                {
                  sale: ware.sale,
                  object: ware.object,
                  rest: ware.rest,
                  replenish: ware.replenish
                }
              ]
            };
          } else {
            corruptedWaresObject[ware.code]['replenish'] += ware.replenish;
            corruptedWaresObject[ware.code]['rest'] += ware.rest;
            corruptedWaresObject[ware.code]['positions'].push({
              ...ware.sale,
              rest: ware.rest,
              replenish: ware.replenish
            });
          }
        }
      });
      const dialogs: Array<Observable<any>> = [];
      let final = true;
      Object.keys(corruptedWaresObject).forEach((key) => {
        const ware = corruptedWaresObject[key];
        if (ware['rest'] && ware['replenish']) {
          dialogs.push(Observable.create((observer) => {
            if (final) {
              const dialog = this.dialog.open(ReplenishmentPalletConfirmComponent, {
                data: ware,
                disableClose: true
              });
              dialog.afterClosed().subscribe(
                (res) => {
                  if (res) {
                    const corruptedWares: Array<any> = [];
                    ware['positions'].forEach((position) => {
                      const params: Object = {
                        waresBarcode: ware['code'],
                        waresCount: position['replenish'],
                        waresSource: position['object']['palletBarcode'],
                        waresReceiver: position['sale']['positionBarcode'],
                        cart: false,
                        action: ware['action'],
                      };
                      corruptedWares.push(this.localService.makeReplenishment(this.task.guid, params));
                    });
                    if (corruptedWares.length) {
                      this.rbs.setDownloadScreen();
                      forkJoin(...corruptedWares).subscribe(
                        (ans: Object[]) => {
                          ans.forEach(answer => {
                            if (answer['error']) {
                              this.handleMessage(ans['mes']);
                              final = false;
                            }
                            this.rbs.finalScreen();
                            observer.next(ware);
                            observer.complete();
                          });
                        },
                        (err: any) => {
                          this.handleMessage(err);
                          final = false;
                          observer.error();
                          observer.complete();
                        }
                      );
                    } else {
                      observer.next(ware);
                      observer.complete();
                    }
                  } else {
                    observer.error();
                    observer.complete();
                  }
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
        concat(...dialogs).subscribe(
          (res: any) => {},
          (err: any) => {
            final = false;
            this.taskStore.getTask();
          },
          () => {
            if (final) {
              this.final();
            }
          }
        )
      } else {
        this.final();
      }
    }
  }

  private final(): void {
    if (!/^PV\d+$/i.test(this.task.pallet)) {
      const dialog = this.dialog.open(ReplenishmentPalletFinalComponent, {
        data: [this.task.pallet],
        disableClose: true
      });
      dialog.afterClosed().subscribe(
        (lift) => {
          if (lift) {
            const params: Object = {
              type: 'palletLifting',
              palletBarcode: this.task.pallet,
            };
            this.parent.rbs.setDownloadScreen();
            this.parent.localService.makeNewTask(params).subscribe(
              (ans: Object) => {
                if (!ans['error']) {
                  this.taskStore.setTaskStatus(TaskStatus.done);
                } else {
                  this.handleMessage(ans['mes']);
                }
              },
              (err: any) => this.handleMessage(err)
            );
          } else {
            this.taskStore.setTaskStatus(TaskStatus.done)
          }
        }
      );
    } else {
      this.taskStore.setTaskStatus(TaskStatus.done);
    }
  }

  showMessage(messages: string|Array<string>, config: MatSnackBarConfig = {}): void {
    const message = messages instanceof Array ?
      messages.join(' ') :
      messages;
    if (message.length > 0) {
      this.snackBarRef = this.snackBar.open(message, 'Ок', {
        duration: 0,
        verticalPosition: 'top',
        ...config
      });
    }
  }

  dismiss(): void {
    if (this.snackBarRef) {
      this.snackBarRef.dismiss();
    }
  }

  getData(): void {
    this.taskStore.getTask();
  }
}
