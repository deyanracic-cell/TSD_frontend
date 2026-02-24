import { Injectable } from '@angular/core';
import {RestService} from "../../shared/services/rest.service";
import {Observable} from "rxjs/Observable";
import {UrlModels} from "../../../models/urls.model";

@Injectable()
export class ChangeTaskStatusService {

  constructor(private _restService: RestService) { }

  public put(params, taskId): Observable<any> {
    return this._restService.put(UrlModels.apiChangeTaskStatus.replace('{taskId}', taskId), params)
  }

}
