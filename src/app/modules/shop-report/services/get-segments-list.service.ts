import { Injectable } from '@angular/core';
import { RestService } from '../../shared/services/rest.service';
import { Observable } from 'rxjs/Observable';
import { UrlModels } from '../../../models/urls.model';
import { Presets } from '../../../common/presets';

@Injectable()
export class GetSegmentsListService {

  constructor(private _restService: RestService) { }

  public get(): Observable<any> {
    return this._restService.get(UrlModels.apiGetSegmentsList, {}, Presets.settingsWithLocalStorage)
    // let data = this._restService.get(UrlModels.apiGetSegmentsList, {}, Presets.settingsWithLocalStorage);
    // return this._restService.post(UrlModels.apiSetSegments, {data: 1})
  }
}
