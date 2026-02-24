import { Injectable } from '@angular/core';
import {RestService} from "../../shared/services/rest.service";
import {Observable} from "rxjs/Observable";
import {UrlModels} from "../../../models/urls.model";

@Injectable()
export class GetPartlyAcceptedListService {

  constructor(private _restService: RestService) { }

  public get(guid):Observable<any> {
    return this._restService.get(UrlModels.apiGetPartlyAccepted.replace('{guid}', guid))
  }

}
