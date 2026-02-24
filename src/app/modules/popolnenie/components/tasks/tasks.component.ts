import {Component, OnInit, ViewChild} from '@angular/core';
import { User } from '../../model/user';
import { GetDataService } from "../../services/get-data.service";
import { PopolnenieService } from "../../services/popolnenie.service";
import {SystemMessageService} from "../../../shared/services/system-message.service";
import {RequestBlockScreenComponent} from "../../../shared/components/request-block-screen/request-block-screen.component";
import {RestService} from "../../../shared/services/rest.service";
import {ActivatedRoute, Router} from "@angular/router";
import {forkJoin} from "rxjs/observable/forkJoin";
@Component({
  selector: 'app-tasks',
  templateUrl: './tasks.component.html',
  styleUrls: ['./tasks.component.css']
})
export class TasksComponent implements OnInit {
  public load: boolean = true;
  public checkboxSelected: boolean;
  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  constructor(
    private _getDataService: GetDataService,
    public _data_storage: PopolnenieService,
    private _systemMesService: SystemMessageService,
    private _restService: RestService,
    private _router: Router,
    private _route: ActivatedRoute
  ) { }

  ngOnInit() {
    if (this._restService.auth['id']) {
      this.start();
      this._data_storage.getPopolnenieData = this.getPopolnenieData.bind(this);
      this._data_storage.startPopolnenie = this.startPopolnenie.bind(this);
      this.getPopolnenieData()
    } else {
      this._router.navigate([''], {relativeTo: this._route.parent})
    }
  }

  private getPopolnenieData() {
    this._getDataService.getData(this._restService.auth['id']).subscribe(
      (res:any)=>{
        if (!res.error) {
          this._data_storage.all_tasks = res.rows;
          this._data_storage.user.countData();
          // this.calculateData();
          this.finish()
        } else {
          this.finish(res.mes)
        }
    }, (err: any) => this.finish(err)
    )
  }

  // private calculateData() {
  //   this._data_storage.all_tasks.forEach(pallet=>{
  //     pallet['object']['total_wares_count'] = 0;
  //     pallet['object']['active_wares_count'] = 0;
  //     pallet['wares'].forEach(ware=>{
  //       pallet['object']['total_wares_count']+=1;
  //       pallet['object']['active_wares_count'] = ware['emergency'] ? pallet['object']['active_wares_count'] + 1 : pallet['object']['active_wares_count'];
  //     })
  //   })
  // }

  public checkboxClicked(event: Event) {
    event.stopPropagation();
  }

  public addSelectedPallet(pallet) {
    this._data_storage.user.countData();
  }

  public openPalletInfo(pallet) {
    pallet['open_info'] = !pallet['open_info']
  }

  private startPopolnenie() {
    this.start();
    this.load = true;
    let counter = 0;
    let data = [];
    let popolnenie_tasks_to_create = [];
    this._data_storage.user.pickedPallets.forEach(x=>{
      if (!x['replenishment']['guid']) {
        data[counter] = {
          type: "replenishment",
          palletBarcode: x['object']['palletBarcode'],
          userId: this._restService.auth['id']
        };
        popolnenie_tasks_to_create.push(this._getDataService.makeNewTask(data[counter]))
      }
    });
    if (popolnenie_tasks_to_create.length > 0) {
      forkJoin(...popolnenie_tasks_to_create)
        .subscribe(
          (res: any)=> {
            let errorMesages = [];
            res.forEach(x=> {
              if (x.error) {
                errorMesages.push(x.mes)
              }
              this._data_storage.user.pickedPallets.forEach(pal => {
                if (pal['object']['palletBarcode'] === x['object']['palletBarcode']) {
                  pal['replenishment']['guid'] = x['docs'][0]['guid']
                }
              })
            });
            if (errorMesages.length > 0) {
              this.finish(errorMesages.join(' '))
            } else {
              this._router.navigate(['products'], {relativeTo: this._route.parent})
            }
          }
        )
    } else {
      this._router.navigate(['products'], {relativeTo: this._route.parent})
    }
  }

  private start() {
    this.rbs.setDownloadScreen();
    this.load = true;
  }

  private finish(errMes = '', successMes = '') {
    if (errMes) {
      this._systemMesService.systemErrorMessage = errMes
    } else if (successMes) {
      this._systemMesService.systemSuccessMessage = successMes
    }
    this.load = false;
    this.rbs.finalScreen();
  }

}
