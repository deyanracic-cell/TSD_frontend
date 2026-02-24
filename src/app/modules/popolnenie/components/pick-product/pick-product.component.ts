import {Component, OnInit, ViewChild} from '@angular/core';
import { GetDataService } from "../../services/get-data.service";
import { PopolnenieService } from "../../services/popolnenie.service";
import { SystemMessageService } from "../../../shared/services/system-message.service";
import { RestService } from "../../../shared/services/rest.service";
import {RequestBlockScreenComponent} from "../../../shared/components/request-block-screen/request-block-screen.component";

@Component({
  selector: 'app-pick-product',
  templateUrl: './pick-product.component.html',
  styleUrls: ['./pick-product.component.css']
})
export class PickProductComponent implements OnInit {
  public load: boolean = false;
  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  constructor(
    private _getDataService: GetDataService,
    public _data_storage: PopolnenieService,
    private _systemMesService: SystemMessageService,
    private _restService: RestService
  ) { }

  ngOnInit() {
  }

  public checkboxClicked(event: Event) {
    event.stopPropagation();
  }

  public changePickedProductStatus(pallet, ware) {
    this.start();
    if (ware.select) {
      this.selectNewRow(pallet, ware)
    } else {
      this.deleteRow(pallet, ware)
    }
  }

  private selectNewRow(pallet, ware) {
    let data = {
      waresBarcode: ware.code,
      waresCount: 0,
      waresSource: pallet['object']['palletBarcode'],
      waresReceiver: pallet['object']['positionBarcode'],
      userid: this._restService.auth['id']
    };
    this._getDataService.selectNewRow(data, pallet['replenishment']['guid'])
      .subscribe(
        (res: any) => {
          if (!res.error) {
            this.getPopolnenieData();
            // this.finish('', 'wares selected')
          } else {
            ware.select = false;
            this.finish(res.mes)
          }
        }, (err: any) => {
          this.finish(err);
          ware.select = false;
        }
      )
  }

  private deleteRow(pallet, ware) {
    this._getDataService.deleteRow(pallet['replenishment']['guid'], ware['code'])
      .subscribe(
        (res: any) => {
          if (!res.error) {
            this.getPopolnenieData();
            // this.finish('', 'wares deleted')
          } else {
            this.finish(res.mes)
          }
        }, (err: any) => this.finish(err)
      )
    // this._data_storage.user.countPickedGoods(ware);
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

  public openDates(ware) {
    ware['opened'] = !ware['opened']
  }

  //  private calculateData() {
  //   this._data_storage.all_tasks.forEach(pallet=>{
  //     pallet['object']['total_wares_count'] = 0;
  //     pallet['object']['active_wares_count'] = 0;
  //     pallet['wares'].forEach(ware=>{
  //       pallet['object']['total_wares_count']+=1;
  //       pallet['object']['active_wares_count'] = ware['emergency'] ? pallet['object']['active_wares_count'] + 1 : pallet['object']['active_wares_count'];
  //     })
  //   })
  // }

}
