import { Injectable } from '@angular/core';
import { RestService } from '../../shared/services/rest.service';
import {UrlModels} from "../../../models/urls.model";
import {Observable} from "rxjs/Observable";

@Injectable()
export class GetAllDataByShopService {

  constructor(private _restService: RestService) { }

  public get(params): Observable<any> {
    return this._restService.get(UrlModels.apiGetSumBySegments, params)
  }
}
