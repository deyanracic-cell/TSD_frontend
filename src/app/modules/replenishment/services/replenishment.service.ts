import { Injectable } from '@angular/core';
import { RestService } from '../../shared/services/rest.service';
import { Observable } from 'rxjs';
import { UrlModels } from '../../../models/urls.model';
import { hmsResponseHandler } from '../../../helpers/hmsHandler';
import { DirectionInterface } from '../models/replenishment.models';

@Injectable()
export class ReplenishmentService {

  direction: DirectionInterface = null;

  constructor(
    private _restService: RestService,
  ) { }

  get user_id() {
    return this._restService.auth.id;
  }

  get auth() {
    return this._restService.auth;
  }

  getDirections(): Observable<Object> {
    return this._restService.get(UrlModels.apiReplenishmentDirections, {userid: this.user_id})
      .pipe(hmsResponseHandler);
  }

  getData(selected = false): Observable<Object> {
    return this._restService.get(UrlModels.apiGetPopolnenieData,
      {
        userid: this.user_id,
        onlySelectedPallet: selected,
        direction: this.direction.code.trim(),
      });
  }

  createReplenishmentTask(wares): Observable<Object> {
    return this._restService.post(UrlModels.apiGetPopolnenieData, {
      userid: this.user_id,
      wares: wares
    });
  }

  getTask(guid: string): Observable<Object> {
    return this._restService.get(UrlModels.apiMakeNewTaskShip + '/' + guid, {});
  }

  makeNewTask(data: Object): Observable<Object> {
    const params = Object.assign({userId: this.user_id}, data);
    return this._restService.post(UrlModels.apiMakeNewTaskShip, params);
  }

  cancelTask(guid: string): Observable<Object> {
    return this._restService.get(
      UrlModels.apiCancelTask.replace('{guid}', guid),
      {
        status: null,
        userid: this.user_id
      });
  }

  setTaskStatus(guid: string, data: Object): Observable<Object> {
    const params = Object.assign({userid: this.user_id}, data);
    return this._restService.put(UrlModels.apiSetTaskStatus.replace('{guid}', guid), params);
  }

  getReplenishment(guid: string): Observable<Object> {
    return this._restService.get(UrlModels.apiMakeReplenishment.replace('{guid}/rows', guid));
  }

  makeReplenishment(guid: string, data: Object): Observable<any> {
    const params: Object = Object.assign({userid: this.user_id}, data);
    return this._restService.post(UrlModels.apiMakeReplenishment.replace('{guid}', guid), params);
  }

  replenishmentCart(guid: string, data: Object): Observable<any> {
    const params: Object = Object.assign({userid: this.user_id}, data);
    return this._restService.post(UrlModels.apiReplenishmentCart.replace('{guid}', guid), params);
  }

  getOldestPallet(barcode: string): Observable<Object> {
    return this._restService.get(UrlModels.apiOldestPallet.replace('{barcode}', barcode));
  }

  palletChange(data: Object): Observable<any> {
    const params = Object.assign({userId: this.user_id}, data);
    return this._restService.post(UrlModels.apiWorkWithPallet, params);
  }
  moveWareToBox(data: Object): Observable<any> {
    const params = Object.assign({userId: this.user_id}, data);
    return this._restService.post(UrlModels.apiWaresPallet, params)
  }
}
