import { Injectable } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { RestService } from '../../shared/services/rest.service';
import { UrlModels } from '../../../models/urls.model';

import { Presets } from '../../../common/presets';
@Injectable()
export class GetLaborDataService {

  constructor(private _restService: RestService
  ) {}

  getLaborData(mainstream_code, date): Observable<any> {
      date = date.replace(/-/g, '');
      return this._restService.get(UrlModels.apiLabor.replace('{direct_code/date}', mainstream_code + '/' + date), {},
        Presets.settingsWithLocalStorage)
    }
}
