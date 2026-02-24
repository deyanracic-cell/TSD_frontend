import { Injectable } from '@angular/core';
import {RestService} from '../../shared/services/rest.service';
import {Observable} from 'rxjs/Observable';
import {UrlModels} from '../../../models/urls.model';
import {Presets} from '../../../common/presets';

@Injectable()
export class GetSqliteSegmentsListService {

  constructor(private _restService: RestService) { }
  public get(): Observable<any> {
    return this._restService.get(UrlModels.apiGetSegments, {}, Presets.settingsWithLocalStorage)
  }
}
