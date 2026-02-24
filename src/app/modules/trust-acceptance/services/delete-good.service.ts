import { Injectable } from '@angular/core';
import { RestService } from '../../shared/services/rest.service';
import {Observable} from "rxjs/Observable";
import {UrlModels} from "../../../models/urls.model";

@Injectable()
export class DeleteGoodService {

  constructor(private _restService: RestService) { }

  public delete(params, taskId): Observable<any> {
    return this._restService.delete(UrlModels.apiDeleteGood.replace('{taskId}', taskId), params)
  }

}
