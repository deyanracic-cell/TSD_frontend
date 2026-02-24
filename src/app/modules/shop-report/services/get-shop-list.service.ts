import { Injectable } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { UrlModels } from '../../../models/urls.model';
import { Presets } from '../../../common/presets';
import { RestService } from '../../shared/services/rest.service';

@Injectable()
export class GetShopListService {

  constructor(private _restService: RestService

  ) { }

  getShopsList(): Observable<any> {
      return this._restService.get(UrlModels.apiGetShopsList, {}, Presets.settingsWithLocalStorage)
    }

}
