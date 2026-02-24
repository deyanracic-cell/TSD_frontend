import { Injectable } from '@angular/core';
import {Observable} from "rxjs/Observable";
import {RestService} from "../../shared/services/rest.service";
import {UrlModels} from "../../../models/urls.model";

@Injectable()
export class GetDataService {

  constructor(private _restService: RestService) {

  }

  public getData(_userId): Observable<any> {
    return this._restService.get(UrlModels.apiGetPopolnenieData, {userid: _userId})
  }

  public getMainstream(_userId): Observable<any> {
    return this._restService.get(UrlModels.apiDirections.replace('{user_id}', _userId))
  }
  public transpherPallet(data): Observable<any> {
    return this._restService.post(UrlModels.apiMakeNewTaskShip, data)
  }
  public makeNewTask(data): Observable<any> {
    return this._restService.post('service1c/docs/TaskReplenishment/task', data)
    // return this._restService.post(UrlModels.apiMakeNewTaskShip, data)
  }
  public selectNewRow(data, guid): Observable<any> {
    return this._restService.post(UrlModels.apiSelectNewRow.replace('{guid}', guid), data)
  }
  public getRoute(userId): Observable<any> {
    return this._restService.get(UrlModels.apiGetRoute.replace('{userId}', userId))
  }
  public nextTaskStatus(data, taskGuid): Observable<any> {
    return this._restService.put(UrlModels.apiNextTaskStatus.replace('{taskGuid}', taskGuid), data)
  }
  public deleteRow(guid, waresCode): Observable<any> {
    return this._restService.delete(UrlModels.apiDeleteRow.replace('{guid}', guid).replace('{barcode}', waresCode))
  }



}
