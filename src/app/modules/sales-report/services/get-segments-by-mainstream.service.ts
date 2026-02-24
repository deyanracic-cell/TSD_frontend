import { Injectable } from '@angular/core';
import { RestService } from '../../shared/services/rest.service';
import { UrlModels } from '../../../models/urls.model';
import { Presets } from '../../../common/presets';
import { Observable } from 'rxjs/Observable';

@Injectable()
export class GetSegmentsByMainstreamService {

  constructor(private _restService: RestService) { }
  public get(mainstream): Observable<any> {
    return this._restService.get(UrlModels.apiGetSegmentsByMainstream.replace('{mainstream}', mainstream), {}, Presets.settingsWithLocalStorage)
  }

}
