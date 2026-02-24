import { Injectable } from '@angular/core';
import { RestService } from "../../shared/services/rest.service";
import { Observable } from "rxjs/Observable";
import { UrlModels } from "../../../models/urls.model";

@Injectable()
export class GetDataService {

  constructor(
    private _restService: RestService
  ) { }

  public printDifferences(guid): Observable<any> {
    return this._restService.get(UrlModels.apiPrintDifferences.replace('{guid}', guid))
  }
  public createNewPallet(data): Observable<any> {
    return this._restService.post(UrlModels.apiCreatePalletByCode, data)
  }
  public getNoAcceptedWares(guid, waresCode): Observable<any> {
    return this._restService.get(UrlModels.apiGetNotAcceptedAlcohol.replace('{guid}', guid).replace('{waresCode}', waresCode))
  }

}
