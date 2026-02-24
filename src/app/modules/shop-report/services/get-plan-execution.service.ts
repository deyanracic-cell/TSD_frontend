import { Injectable } from '@angular/core';
import {Observable} from 'rxjs/Observable';
import { RestService } from '../../shared/services/rest.service';
import {UrlModels} from '../../../models/urls.model';

@Injectable()
export class GetPlanExecutionService {

  constructor(private _restService: RestService) { }
  public get(params): Observable<any> {
    return this._restService.get(UrlModels.apiGetPlanExecution, params)
  }
}
