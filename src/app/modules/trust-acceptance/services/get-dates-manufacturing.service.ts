import { Injectable } from '@angular/core';
import { RestService } from '../../shared/services/rest.service';
import { Observable } from 'rxjs/Observable';
import { UrlModels } from '../../../models/urls.model';

@Injectable()
export class GetProductManufacturingDates {

  constructor(private _restService: RestService) { }

  public get(task_guid, waresCode): Observable<any> {
    return this._restService.get(UrlModels.apiGetProductManufacturingDates
      .replace('{guid}', task_guid)
      .replace('{waresCode}', waresCode))
  }

  public getByDM(task_guid, data_matrix): Observable<any> {
    return this._restService.get(UrlModels.apiGetProductManufacturingDatesByMatrix
      .replace('{guid}', task_guid)
      .replace('{data_matrix}', data_matrix))
  }

  public getByMark(task_guid, mark): Observable<any> {
    return this._restService.get(UrlModels.apiGetProductManufacturingDatesByMark
      .replace('{guid}', task_guid)
      .replace('{marks}', mark));
  }

}
