import { Injectable } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { RestService } from '../../shared/services/rest.service';
import { UrlModels } from '../../../models/urls.model';
import { Presets } from '../../../common/presets';

@Injectable()
export class GetDataService {

  constructor(private _restService: RestService) { }

  public get(params): Observable<any> {
    return this._restService.get(UrlModels.apiGetTrademarkData, params, Presets.settingsWithLocalStorage)
  }
}
