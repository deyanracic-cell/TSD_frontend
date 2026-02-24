import { Injectable } from '@angular/core';
import { RestService } from '../../shared/services/rest.service';
import { Observable } from 'rxjs/Observable';
import { UrlModels } from '../../../models/urls.model';
import { Presets } from '../../../common/presets';

@Injectable()
export class GetSummaryCashDataService {

  constructor(private _restService: RestService) { }

  public getSummaryCash(): Observable<any> {
    // return this._restService.get(UrlModels.apiSummaryCashReport, {}, Presets.settingsWithServiceStorageForQuotHor)
    return this._restService.get(UrlModels.apiSummaryCashReport)
  }

}
