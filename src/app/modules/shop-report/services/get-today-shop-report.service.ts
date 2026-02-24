import { Injectable } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { UrlModels } from '../../../models/urls.model';
import { RestService } from '../../shared/services/rest.service';
import { Presets } from '../../../common/presets';

@Injectable()
export class GetTodayShopReportService {

  constructor(private _restService: RestService) { }

   public getShopReportToday(params): Observable<any> {
    // let test = {'olapCode': '5'};
        return this._restService
            .get(UrlModels.apiShopReportToday, params);
    }

}
