import { Injectable } from '@angular/core';
import {RestService} from "../../shared/services/rest.service";
import {Observable} from "rxjs/Observable";
import {UrlModels} from "../../../models/urls.model";

@Injectable()
export class GetDocumentsService {

  constructor(private _restService: RestService) { }

  public get(partner): Observable<any> {
    return this._restService.get(UrlModels.apiGetDocumentsList.replace('{PartnerCode}', partner))
  }

  public getClose(task): Observable<any> {
    return this._restService.get(UrlModels.apiGetDocumentsToClose.replace('{taskId}', task))
  }

  public change(document, data): Observable<any> {
    const documentType = document['type'].toLowerCase();
    const documentGuid = document['guid'];
    return this._restService.put(UrlModels.apiChangeDocumentStatus.replace('{documentType}', documentType).replace('{shipmentGuid}', documentGuid), data)
  }

  public getAcceptanceDocs(): Observable<any> {
    return this._restService.get(UrlModels.apiGetAcceptanceDocuments)
  }

}
