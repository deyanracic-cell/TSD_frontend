import { Injectable } from '@angular/core';
import { Observable, zip } from 'rxjs';
// import { URLSearchParams, RequestOptions, Headers, Response } from '@angular/http';
import { RestService } from '../../shared/services/rest.service';
import { UrlModels } from '../../../models/urls.model';
import { SystemMessageService } from '../../shared/services/system-message.service';
import { Presets } from '../../../common/presets';
import {GetCuaServerTimeService} from "../../shared/services/get-cua-server-time.service";
import { map } from 'rxjs/operators';

@Injectable()
export class StorageCapacityService {

    private _capacity: any = [];
    private _segment: any;
    private _family: any;
    private _third: any;
    private _thirdNum: any;
    private _assortLevels: any;
    private _thirdInfo: any;
    private _famyliDetail: any;
    private _thirdInfVal: Array<Object>;

    public activeNoBalance: Object = {
      wares: [],
      totalCount: 0,
      opened: false
    };

    constructor(
        private _restService: RestService,
        private _systemMesService: SystemMessageService,
        private _getServerTime: GetCuaServerTimeService
    ) { }

    public fillStorageCapacity(shop: any, segment: any): Observable<any> {
      const obses = [];
      segment.forEach(s => obses.push(this._restService
        .post(UrlModels.apiStorageCapacity, {
          SegmentCodes: [s],
          StoreCode: shop
        })));
      return zip(...obses).pipe(map(results => {
        const result = {data: [], error: false};
        results.forEach(res => {
          if (!res['error']) {
            result.data = [...result.data, ...res['data']];
          } else {
            this._systemMesService.systemErrorMessage = res['mes'];
          }
        });
        return result;
      }));
    }

    get storageCapacity(): any {
      return this._capacity;
    }
    // сегмент
    set selectedSegment(value: any) {
      this._segment = value;
    }

    get selectedSegment() {
       return this._segment;
    }
    // семья
    set selectedFamily(value: any) {
      this._family = value;
    }

    get selectedFamily() {
       return this._family;
    }
    // ассортиментные уровни
    get assortLevels() {
       return this._assortLevels;
    }

    set assortLevels(value: any) {
      this._assortLevels = value;
    }

    // трети
    set selectedThird(value: any) {
      const self = this;
      // let activeOnly: any;
      value = value.filter((x) => {return x.active === true || (!x.active && x.balance > 0)});
      this._third = value.sort(
        function (x, y) {
              return self.sortFunction(x, y)
          }
      );
    }
    private sortFunction(x, y) {
        const first = x.waresName;
        const second = y.waresName;
        if (first > second) {
          return 1
        } else if (first < second) {
          return -1
        } else if (first === second) {
          return 0
        }
    }

    get selectedThird() {
       return this._third;
    }

   set selectedThirdNum(value: any) {
      this._thirdNum = value;
    }

    get selectedThirdNum() {
       return this._thirdNum;
    }

    set thridInfo(value: any) {
      this._thirdInfo = value;
    }

    get thridInfo() {
       return this._thirdInfo;
    }

    // детализация по семье
    set famyliDetail(value: any) {
      // value = value.filter((x) => {return (x.active === true && x.balance > 0) || (!x.active && x.balance > 0)});
      // value = value.filter((x) => {return x.active === true });
      let _val = [];
      value.forEach(x=>{
        if ((x.active === true && x.balance > 0) || (!x.active && x.balance > 0)) {
          _val.push(x)
        } else if (x.active && x.balance == 0) {
          this.activeNoBalance['wares'].push(x);
          this.activeNoBalance['totalCount']++
        }
      });
      this._famyliDetail = _val;
    }

    get famyliDetail() {
       return this._famyliDetail;
    }


    set _thirdInf(value: Array<Object>) {
      this._thirdInfVal = value;
    }

    get _thirdInf(): Array<Object> {
       return this._thirdInfVal;
    }

    private curTimeVal: string;
    set curTime(value: string) {this.curTimeVal = value}
    get curTime() {return this.curTimeVal}

    private selectedCategoryVal: Object;
    set selectedCategory(value: Object) {this.selectedCategoryVal = value}
    get selectedCategory() {return this.selectedCategoryVal}

    public getCurTime() {
      this._getServerTime.get().subscribe(
        (res: any)=> {
          if (!res.error) {
            let time = res['servertime'].split('T')[1];
            this.curTime = time.split(':')[0] + ':' + time.split(':')[1];
          } else {
            this._systemMesService.systemErrorMessage = res.mes
          }
        }, (err: any) => this._systemMesService.systemErrorMessage = err
      )
    }

    private _seasonAssortimentByThirds: Object = {};
    get seasonAssortimentByThirds() {return this._seasonAssortimentByThirds}
    set seasonAssortimentByThirds(value: Object) {this._seasonAssortimentByThirds = value}
}
