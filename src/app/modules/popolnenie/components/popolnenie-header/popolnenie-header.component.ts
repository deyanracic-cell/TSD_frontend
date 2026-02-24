import {Component, OnChanges, OnInit, ViewChild} from '@angular/core';
import { RestService } from "../../../shared/services/rest.service";
import { GetDataService } from "../../services/get-data.service";
import { PopolnenieService } from "../../services/popolnenie.service";
import {SystemMessageService} from "../../../shared/services/system-message.service";
import {ActivatedRoute, NavigationEnd, Router} from "@angular/router";
import {Observable} from "rxjs/Observable";
import {forkJoin} from "rxjs/observable/forkJoin";
import {AreYouSureComponent} from "../../../shared/components/are-you-sure/are-you-sure.component";
import {RequestBlockScreenComponent} from "../../../shared/components/request-block-screen/request-block-screen.component";

@Component({
  selector: 'app-popolnenie-header',
  templateUrl: './popolnenie-header.component.html',
  styleUrls: ['./popolnenie-header.component.css']
})
export class PopolnenieHeaderComponent implements OnInit {
  public load: boolean = true;
  public firstBtnCallback: Function;
  public secondBtnCallback: Function;
  public firstBtnText: string = '';
  public secondBtnText: string = '';
  public firstBtnDisabledCondition: Function = ()=>false;
  public secondBtnDisabledCondition: Function = ()=>false;

  @ViewChild(AreYouSureComponent)
  aus: AreYouSureComponent;

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  constructor(
    private _restService: RestService,
    private _getDataService: GetDataService,
    public _data_storage: PopolnenieService,
    private _systemMesService: SystemMessageService,
    private _route: ActivatedRoute,
    private _router: Router
  ) {
    _router.events.subscribe((val) => {
        if (val instanceof NavigationEnd) {
          this.defineBtnsByUrl(val.url.split('/')[(val.url.split('/')).length - 1])
        }
    });
  }

  ngOnInit() {
    if (this._restService.auth['id']) {
      this.getDirection()
    }
  }

  private defineBtnsByUrl(url) {
    switch (url) {
      case 'tasks':
      case 'popolnenie':
        this.firstBtnCallback = this.putDownPallet.bind(this);
        this.secondBtnCallback = this.startPopolnenie.bind(this);
        this.firstBtnText = 'Снять';
        this.secondBtnText = 'Начать пополнение';
        this.firstBtnDisabledCondition = ()=>{
          return this._data_storage.user.pickedPallets.length === 0
        };
        this.secondBtnDisabledCondition = this.firstBtnDisabledCondition;
        break;
      case 'products':
        this.firstBtnCallback = this.completeTask.bind(this);
        this.secondBtnCallback = this.goToRoute.bind(this);
        this.firstBtnText = 'Завершить';
        this.secondBtnText = '<=>';
        this.firstBtnDisabledCondition = ()=>{
          return this._data_storage.user.picked_goods.length === 0
        };
        this.secondBtnDisabledCondition = this.firstBtnDisabledCondition;
        break;
      case 'routes':
        this.firstBtnCallback = this.completeTask.bind(this);
        this.secondBtnCallback = this.goToProducts.bind(this);
        this.firstBtnText = 'Завершить';
        this.secondBtnText = '<=>';
        this.firstBtnDisabledCondition = ()=>{
          return this._data_storage.user.picked_goods.length === 0
        };
        this.secondBtnDisabledCondition = this.firstBtnDisabledCondition;
        break;
      default:
        this.firstBtnCallback = this.defaultBtnsFunc.bind(this);
        this.secondBtnCallback = this.defaultBtnsFunc.bind(this);
        this.firstBtnText = 'Завершить';
        this.secondBtnText = '<=>';
        break;
    }
  }

  private completeTask() {
    this.aus.open('Завершение задания', 'Хотите завершить пополнение?', '', 'confirmFinishPopolnenie')
  }
  private goToProducts() {
    this._router.navigate(['products'], {relativeTo: this._route.parent})
  }
  private goToRoute() {
    this._getDataService.getRoute(this._restService.auth['id'])
      .subscribe(
        (res: any) => {
          if (!res.error) {
            this._data_storage.user.setRoute(res.route);
            this._router.navigate(['routes'], {relativeTo: this._route.parent})
          } else {
            this.finish(res.mes)
          }
        }, (err: any) => this.finish(err)
      );

  }

   private getDirection() {
    this._getDataService.getMainstream(this._restService.auth['id'])
      .subscribe(
        (res: any)=> {
          if (!res.error) {
            this._data_storage.createUser({mainstream: res.data[0]});
            this.finish()
          } else {
            this.finish(res.err)
          }
        }, (err: any) => this.finish(err)
      )
  }

  private defaultBtnsFunc() {
    console.log('default');
  }

  private startPopolnenie() {
    this._data_storage.startPopolnenie()
  }


  private putDownPallet() {
    this.load = true;
    let data = {
      userId: this._restService.auth['id'],
      type: 'palletRemoving',
      palletBarcode: this._data_storage.user.pickedPallets[0]['object']['palletBarcode']
    };
    this._getDataService.transpherPallet(data)
      .subscribe(
        (res: any)=> {
          if (!res.error) {
            this._data_storage.getPopolnenieData();
            this.finish('', 'Задание на снятие паллеты отправлено')
          } else {
            this.finish(res.mes)
          }
        }, (err: any) => this.finish(err)
      );
  }

  private finish(errMes = '', successMes = '') {
    if (errMes) {
      this._systemMesService.systemErrorMessage = errMes
    } else if (successMes) {
      this._systemMesService.systemSuccessMessage = successMes
    }
    this.load = false;
  }

  public handleAreYouSureComponent(event) {
    switch (event.modificator) {
      case 'confirmFinishPopolnenie':
        if (event.value) {
          this.defineTasksToClose();
        }
        break;
      case 'confirmPickUpPallet':
        if (event.value) {
          this.pickUpPallet(event.item)
        } else {
          this._router.navigate(['tasks'], {relativeTo: this._route.parent})
        }
        break;
      default:
        console.log(event)
    }
  }

  private definePalletsToPickUp() {
    let pallet_to_pick_up = null;
    for (let ind = 0; ind < this._data_storage.user.pickedPallets.length; ind ++) {
      if (!this._data_storage.user.pickedPallets[ind]['object']['pickedUp']) {
        pallet_to_pick_up = this._data_storage.user.pickedPallets[ind]['object']['palletBarcode'];
        break;
      }
    }
    if (pallet_to_pick_up) {
      this.aus.open('Поднятие паллеты ' + pallet_to_pick_up, 'Вы хотите сформировать задание на поднятие паллеты '
        + pallet_to_pick_up, '', 'confirmPickUpPallet', pallet_to_pick_up)
    } else {
      this._router.navigate(['tasks'], {relativeTo: this._route.parent})
    }
  }

  private pickUpPallet(pallets_to_pickup) {
    let data = {
      userId: this._restService.auth['id'],
      type: 'palletLifting ',
      palletBarcode: pallets_to_pickup
    };
    this._getDataService.transpherPallet(data)
      .subscribe(
        (res: any) => {
          if (!res.error) {
            for (let ind = 0; ind < this._data_storage.user.pickedPallets.length; ind ++) {
              if (this._data_storage.user.pickedPallets[ind]['object']['palletBarcode'] === pallets_to_pickup) {
                this._data_storage.user.pickedPallets[ind]['object']['pickedUp'] = true;
                break;
              }
            }
            this.definePalletsToPickUp();
          } else {
            this.finish(res.mes)
          }
        }, (err: any) => this.finish(err)
      )
  }

  private defineTasksToClose() {
    let tasks_to_close = [];
    this._data_storage.user.pickedPallets.forEach(pal => {
      let data = {"status":'DONE', "userid":this._restService.auth['id']};
      tasks_to_close.push(this._getDataService.nextTaskStatus(data, pal['task']['guid']))
    });
    this.setNextTasksStatus(tasks_to_close);
  }

  private setNextTasksStatus(tasks_to_close) {
    forkJoin(...tasks_to_close).subscribe(
      (res: any) => {
        let errorMesages = [];
        res.forEach(x=> {
              if (x.error) {
                errorMesages.push(x.mes)
              }
            });
            if (errorMesages.length > 0) {
              this.finish(errorMesages.join(' '))
            } else {
              this.definePalletsToPickUp()
            }
      }
    )
  }
  private start() {
    this.load = true;
    this.rbs.setDownloadScreen()
  }

  public changeView() {
    this._router.navigate(['products'], {relativeTo: this._route.parent})
  }

}
