import { Injectable } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { UrlModels } from '../../../models/urls.model';
import { RestService } from './rest.service';
import { Presets } from '../../../common/presets';

@Injectable()
export class GetTotalShopReportService {

  constructor(private _restService: RestService) { }

   public getTotalShopReport(params): Observable<any> {
     return this._restService.get(UrlModels.apiTotalShopReport, params, Presets.settingsWithServiceStorageForWorkDay);
    }
}
