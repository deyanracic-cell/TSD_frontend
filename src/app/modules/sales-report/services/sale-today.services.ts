import { Injectable } from '@angular/core';

import { Observable } from 'rxjs/Rx';

import { RestService } from '../../shared/services/rest.service';
import { UrlModels } from '../../../models/urls.model';

@Injectable()
export class SaleTodayService {

  static inArray(p_val, arr) {
      for (let i = 0, l = arr.length; i < l; i++) {
        if (arr[i] == p_val) {
          return true;
        }
      }
      return false;
    }

    constructor(
      private _restService: RestService
    ) {}

    public getSaleTodayAll(): Observable<any> {
        return this._restService
            .get(UrlModels.apiSaleToday);
    }

    public getSegment(): Observable<any> {
      return this._restService.get(UrlModels.apiSegment.replace("{user_id}", this._restService.auth.id ))
    }

    public getSaleToday(): Promise<any> {
      return new Promise((resolve, reject) => {
        this.getSegment().subscribe(
          (res: any) => {
            const segmentCode = [];
            res.data.forEach(item => segmentCode.push(item["wareCode"]));
            this.getSaleTodayAll().subscribe(
              (res: any) => {
                const data = res.filter(x => SaleTodayService.inArray(x.segmentcode, segmentCode));
                resolve(data);
              },
              (err: any) => reject(err)
            );
          },
          (err: any) => reject(err)
        );
      });
    }
}
