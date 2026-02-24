import { Injectable } from '@angular/core';
import { RestService } from '../../shared/services/rest.service';
import {Observable} from 'rxjs/Observable';
import {UrlModels} from '../../../models/urls.model';

@Injectable()
export class SetSqliteSegmentsListService {

  constructor(private _restService: RestService) { }

  public set (segments): Observable <any> {
    return this._restService.post(UrlModels.apiSetSegments, {data: segments})
  }
}
