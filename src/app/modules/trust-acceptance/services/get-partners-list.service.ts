import { Injectable } from '@angular/core';
import {RestService} from "../../shared/services/rest.service";
import {Observable} from "rxjs/Observable";
import {UrlModels} from "../../../models/urls.model";

@Injectable()
export class GetPartnersListService {

  constructor(private _restService: RestService) { }

  public get(): Observable<any> {
    return this._restService.get(UrlModels.apiGetPartnersList)
  }

}
