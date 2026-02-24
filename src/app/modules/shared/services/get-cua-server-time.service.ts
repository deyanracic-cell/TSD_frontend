import { Injectable } from '@angular/core';
import {RestService} from "./rest.service";
import {Observable} from "rxjs/Observable";
import {UrlModels} from "../../../models/urls.model";

@Injectable()
export class GetCuaServerTimeService {

  constructor(private _restService: RestService) { }

  public get():Observable<any> {
    return this._restService.get(UrlModels.apiCuaGetServerTime)
  }

}
