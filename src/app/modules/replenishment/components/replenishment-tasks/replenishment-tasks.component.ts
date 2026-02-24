import { Component, OnInit } from '@angular/core';
import { ReplenishmentComponent } from '../replenishment/replenishment.component';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable, forkJoin } from 'rxjs';
import { ReplenishmentService } from '../../services/replenishment.service';
import { ComponentHandlers, ResponseHandle } from '../../../../helpers/handlers';
import { ReplenishmentPalletService } from '../../services/replenishment-pallet.service';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { NewBarcodeTypes } from '../../../../models/barcode-types.model';
import { Message } from '../../models/enums';
import { MatBottomSheet } from '@angular/material';
import { ReplenishmentWareActionsComponent } from '../modals/replenishment-ware-actions/replenishment-ware-actions.component';
import { TaskStatus } from '../../../../models/task-status';


@ComponentHandlers()
@Component({
  selector: 'app-replenishment-tasks',
  templateUrl: './replenishment-tasks.component.html',
  styleUrls: ['./replenishment-tasks.component.css']
})
export class ReplenishmentTasksComponent implements OnInit {

  private _palletTasks: Array<Object>;
  private _replenishment_guid = '';
  selected = 0;
  handleMessage: MessageHandler;
  private dictPallets: Object;
  scannedWare: Object;
  palletView: Array<Object>;

  constructor(
    public parent: ReplenishmentComponent,
    public localService: ReplenishmentService,
    private palletService: ReplenishmentPalletService,
    private router: Router,
    private route: ActivatedRoute,
    private barcodeService: BarcodeService,
    private bottomSheet: MatBottomSheet,
  ) { }

  get rbs() {
    return this.parent ? this.parent.rbs : null;
  }

  get palletTasks(): Array<Object>{
    return this.palletView;
    // return this.scannedWare ?
      // this._palletTasks.filter(a => a['positions'].some(b => b['wares'].some(c => c['code'] === this.scannedWare['data']['code']))) :
      // this._palletTasks || [];
  }

  get replenishment_guid(): string {
    return this._replenishment_guid;
  }
  set palletTasks(data: Array<Object>) {
    this.selected = 0;
    const pallets: Object = {};
    data.forEach(dataValue => {
      dataValue['wares'].forEach(waresValue => {
        if (!pallets[waresValue['object']['palletBarcode']]) {
          pallets[waresValue['object']['palletBarcode']] = {
            positions: {},
            object: waresValue['object'],
            task: waresValue['task']['guid'],
            rest: 0,
            replenish: 0,
            selected: waresValue['object']['select'],
          };
          if (waresValue['object']['select']) {
            this.selected++;
          }
        }
        pallets[waresValue['object']['palletBarcode']]['positions'][dataValue['sale']['positionBarcode']] = {
          ...dataValue['sale'],
          wares: waresValue['wares'].sort((a, b) => b['emergency'] ? 1 : -1)
        };
        waresValue['wares'].forEach((waresItem) => {
          pallets[waresValue['object']['palletBarcode']]['rest'] += waresItem['rest'];
          pallets[waresValue['object']['palletBarcode']]['replenish'] += waresItem['replenish'];
        });
      });
    });
    this._palletTasks = Object.keys(pallets).map((palletKey) => {
      let wares_count = 0;
      let wares_emergency = 0;
      pallets[palletKey]['positions'] = Object.keys(pallets[palletKey]['positions']).map((positionKey) => {
        wares_count += pallets[palletKey]['positions'][positionKey]['wares'].length;
        wares_emergency += pallets[palletKey]['positions'][positionKey]['wares'].reduce(
          (acc, cur) => acc + (cur['emergency'] ? 1 : 0), 0);
        return pallets[palletKey]['positions'][positionKey];
      });
      pallets[palletKey]['count'] = wares_count;
      pallets[palletKey]['emergency_count'] = wares_emergency;
      return pallets[palletKey];
    }).sort((a, b) => b['emergency_count'] - a['emergency_count']);
    this.dictPallets = pallets;
    console.log(this._palletTasks); // TODO: remove this
    this._replenishment_guid = data[0]['wares'][0]['replenishment']['guid'];
  }

  ngOnInit() {
    this.parent.backButton = '/';
    this.parent.header = 'Пополнение: ' + this.localService.direction.name;
    this.rbs.setDownloadScreen();
    this.localService.getData().subscribe(
      (res: Object) => this.handleGetData(res),
      (err: any) => this.handleMessage(err)
    );
  }

  @ResponseHandle()
  private handleGetData(ans: Object): void {
    if (ans['rows'].length > 0) {
      this.palletTasks = ans['rows'];
      this.palletView = this._palletTasks;
      this.rbs.finalScreen();
    } else {
      this.handleMessage('Задачи отсутсвуют');
      this.parent.back();
    }
  }

  checkboxClicked(event: Event): void {
    event.stopPropagation();
  }

  addSelectedPallet(pallet): void {
    this.selected += (pallet['selected'] ? 1 : -1);
  }

  startTask(): void {
    const pallets = this.palletTasks.filter(palletTask => palletTask['selected']);
    if (pallets.length === 1) {
      const pallet = pallets[0];
      if (['Снят', 'Приост.'].some(status => status === pallet['object']['status'])) {
        if (pallet['task']) {
          this.palletService.palletBarcode = pallets[0]['object']['palletBarcode'];
          this.localService.getTask(pallet['task']).subscribe(
            (res: Object) => this.handleGetTask(res),
            (err: any) => this.handleMessage(err)
          );
        } else {
          const params: Object = {
            type: 'replenishment',
            palletBarcode: pallets[0]['object']['palletBarcode'],
          };
          this.palletService.palletBarcode = pallets[0]['object']['palletBarcode'];
          this.localService.makeNewTask(params).subscribe(
            (res: Object) => this.handleMakeNewTask(res),
            (err: any) => this.handleMessage(err)
          );
        }
      } else {
        this.handleMessage('Паллета не снята');
      }
    } else {
      this.handleMessage('Выбрано более одной паллеты для работы');
    }
  }

  clearFilter(): void {
    delete this.scannedWare;
    this.palletView = this._palletTasks;
  }

  @ResponseHandle()
  private handleMakeNewTask(ans: Object): void {
    this.rbs.finalScreen();
    this.gotoPallet();
  }

  gotoPallet(): void {
    const pallets: Array<Observable<any>|null> = [];
    this.palletTasks.forEach((palletTask) => {
      if (!palletTask['selected'] && palletTask['object']['select'] && palletTask['task']) {
        pallets.push(
          this.localService.setTaskStatus(
            palletTask['task'],
            {status: TaskStatus.suspended}
            )
        );
      }
    });
    if (pallets.length > 0) {
      this.rbs.setDownloadScreen();
      forkJoin(...pallets).subscribe(
        (res: Array<Object>) => {
          this.rbs.finalScreen();
          const errors: Array<string> = [];
          res.forEach((ans) => {
            if (ans['error']) {
              errors.push(ans['mes']);
            }
          });
          if (errors.length > 0) {
            this.handleMessage(errors.join('; '));
          }
        },
        (err: any) => this.handleMessage(err),
        () => this.navigateToPalletPage()
      );
    } else {
      this.navigateToPalletPage();
    }
  }

  private navigateToPalletPage(): void {
    this.router.navigate(['pallet'], {relativeTo: this.route.parent});
  }

  @ResponseHandle()
  private handleGetTask(ans: Object): void {
    switch (ans['status']) {
      case 'PERFORMED':
        this.gotoPallet();
        break;
      case 'DONE':
        this.handleMessage('Задание завершено');
        break;
      default:
        this.localService.setTaskStatus(ans['guid'], {status: 'PERFORMED'}).subscribe(
          (res: Object) => {
            if (!res['error']) {
              this.rbs.finalScreen();
              this.gotoPallet();
            } else {
              this.handleMessage(res['mes']);
            }
          },
          (err: any) => this.handleMessage(err)
        );
        break;
    }
  }

  moveDownPallets(): void {
    const pallets: Array<Observable<any>> = [];
    this.palletTasks.forEach((palletTask) => {
      if (palletTask['selected'] && palletTask['object']['status'] === 'Не выбран') {
        const params: Object = {
          type: 'palletRemoving',
          palletBarcode: palletTask['object']['palletBarcode'],
        };
        pallets.push(this.localService.makeNewTask(params));
      }
    });
    if (pallets.length > 0) {
      forkJoin(...pallets).subscribe(
        (res: Array<Object>) => {
          const errors: Array<string> = [];
          res.forEach((ans) => {
            if (ans['error']) {
              errors.push(ans['mes']);
            }
          });
          if (errors.length > 0) {
            this.handleMessage(errors.join('; '));
          }
        },
        (err: any) => this.handleMessage(err),
        () => this.ngOnInit()
      );
    } else {
      this.handleMessage('Не выбрано доступных для снятия паллет');
    }
  }

  onScan(value): void {
    this.handleFind({value: value})
  }

  handleFind(event): void {
    this.rbs.setDownloadScreen();
    this.barcodeService.identifyBarcode(event['value']).subscribe(
      (res: Object) => this.handleIdentifyBarcode(res),
      // (res: Object) => console.log(res),
      err => this.handleMessage(err)
    );
  }

  @ResponseHandle()
  private handleIdentifyBarcode(ans: Object): void {
    this.rbs.finalScreen();
    switch (ans['barcodetype']) {
      case NewBarcodeTypes.pallet:
        if (!this.dictPallets[ans['data']['barcode']]) {
          this.handleMessage(Message.NO_PALLET);
        } else {
          this.startPallet(ans['data']['barcode']);
        }
        break;
      case NewBarcodeTypes.site:
        const obj = this.palletTasks.find(task => task['object']['position'] === ans['data']['sitename']);
        if (obj) {
          this.startPallet(obj['object']['palletBarcode'])
        }
        break;
      case NewBarcodeTypes.wares:
        this.scannedWare = ans;
        this.palletView = this._palletTasks.filter(a => a['positions']
                                           .some(b => b['wares'].some(c => c['code'] === this.scannedWare['data']['code'])));
        break;
      default:
        this.handleMessage('Неверный тип ШК');
        break;
    }
  }


  private startPallet(barcode: string): void {
    this.palletTasks.forEach(
      palletTask =>
        palletTask['selected'] = palletTask['object']['palletBarcode'] === barcode
    );
    this.startTask();
  }

  wareClick(ware: Object, position: Object, pallet: Object): void {
    const bottomSheet = this.bottomSheet.open(
      ReplenishmentWareActionsComponent,
      {
        data: {
          ...ware,
          action_buttons: [{
            name: 'Полка полная',
            class: 'custom-mat-background-primary',
            action: 'FULLSHELF',
          }]
        }
      });
    bottomSheet.afterDismissed().subscribe(
      action => {
        if (action) {
          this.rbs.setDownloadScreen();
          this.localService
            .makeNewTask({type: 'replenishment', palletBarcode: pallet['object']['palletBarcode']})
            .subscribe(
              (res: Object) => this.handleWareMakeNewTask(res, {
                waresBarcode: ware['code'],
                waresCount: ware['replenish'],
                fromCart: 0,
                waresSource: pallet['object']['palletBarcode'],
                waresReceiver: position['positionBarcode'],
                cart: false,
                action: action
              }),
              err => this.handleMessage(err)
            );
        }
      }
    )
  }

  @ResponseHandle()
  private handleWareMakeNewTask(ans: Object, params): void {
    this.localService
      .makeReplenishment(ans['docs'][0]['guid'], params)
      .subscribe(
        (res: Object) => this.handleWareMakeReplenishment(res, ans['guid']),
        err => this.handleMessage(err)
      );
  }

  @ResponseHandle()
  private handleWareMakeReplenishment(ans: Object, guid: string): void {
    this.localService.setTaskStatus(guid, {status: TaskStatus.done}).subscribe(
      (res: Object) => this.handleWareSetTaskStatus(res),
      err => this.handleMessage(err)
    );
  }

  @ResponseHandle()
  private handleWareSetTaskStatus(ans: Object): void {
    this.ngOnInit();
  }
}
