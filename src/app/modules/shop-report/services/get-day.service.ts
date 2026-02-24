import { Injectable } from '@angular/core';
import { RestService } from '../../shared/services/rest.service';
import { Observable } from 'rxjs/Observable';
import { UrlModels } from '../../../models/urls.model';
import { Presets } from '../../../common/presets';

@Injectable()
export class GetDayService {

  constructor(private _resServie: RestService) { }

  public get(params): Observable<any> {
   return this._resServie.get(UrlModels.apiGetDay, params, Presets.settingsWithServiceStorageForWorkDay)
  }
}
