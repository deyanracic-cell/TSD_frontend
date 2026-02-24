import { Injectable } from '@angular/core';

import { Observable } from 'rxjs/Observable';

import { RestService } from '../../shared/services/rest.service';

@Injectable()
export class GateManService {

  // private _url = '/KURS/API/';
  private _url = '/aorder/';

  private _listUrl: string = this._url + 'listobjbondschedule_zones_time';
  private _sendToQueue: string = this._url + 'api_set_queue';

  private _suppliers: Array<Object>;
  get suppliers (): Array<Object> { return this._suppliers; }
  set suppliers (value: Array<Object>) { this._suppliers = value; }

  private _suppliersQueue: Array<Object>;
  get suppliersQueue (): Array<Object> { return this._suppliersQueue; }
  set suppliersQueue (value: Array<Object>) { this._suppliersQueue = value; }

  private _active1: string;
  get _active1Param(): string {return this._active1}
  set _active1Param (value: string) {this._active1 = value}

  private _active2: string;
  get _active2Param(): string {return this._active2}
  set _active2Param (value: string) {this._active2 = value}

  constructor(
    private restService: RestService
  ) {
    this.suppliers = [];
    this._suppliersQueue = [];
  }

  /**
   * Метод возвращает список всей очереди поставщиков.
   */
  getSheduleList(): Observable<any> {
    return this.restService.get(this._listUrl);
  }

  /**
   * Метод ставит поставщика в очередь на разгрузку.
   * @param idGateQueue id ворот
   * @param idSuppler id поставщика
   */
  sendSuppliersToQueue(idGateQueue: any, idSuppler: any): Observable<any> {
    const params: Object = {
      id_gate_queue: idGateQueue,
      id_suppler: idSuppler,
      status: 1,
      utf8: true
    };

    return this.restService.get(this._sendToQueue, params);
  }

}
