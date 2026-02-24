import { Injectable } from '@angular/core';

import { Observable } from 'rxjs/Observable';

import { RestService } from './rest.service';

@Injectable()
/**
 * Сервис для работы с очередью на воротах приемки.
 */
export class GateQueueService {
  private _url = '/aorder/';
  // private _url = '/KURS/API/';

  private _getGate: string = this._url + 'get_gates';
  private _setGate: string = this._url + 'api_set_gate';

  constructor(private restService: RestService) {
  }

  /**
   * Метод забирает данные о воротах и загруженности из автозаказа.
   *
   * @returns {any}
   */
  public getGatesStatus(): Observable<any> {
    const params: any = {
      utf8: 1
    };

    return this.restService.get(this._getGate, params);
  }

  /**
   * Метод устанавливает статус ворот. В params входят:
   *
   * gate_id – id ворот
   * status – статус ворот
   * suppler_id = NULL – id поставщика
   * gate_queue_id = NULL – id очереди,
   * queue_num = NULL - уникальный номер для поставщика
   *
   * @param gate - объект с данными ворот
   * @param status - статус ворот
   * @returns {Observable|any}
   */
  public setGatesStatus(gate: any, status: number): Observable<any> {
    const params: any = {
      gate_id: gate['IDRECEIVINGZONE'],
      gate_queue_id: gate['GATE_QUEUE_ID'],
      status: status
    };
    // let params: any = {
    //   gate_id: gate['GATE_QUEUE_ID'],
    //   status: status,
    //   suppler_id: gate['SUPPLER_NAME'],
    //   gate_queue_id: gate['GATE_QUEUE_ID'],
    //   queue_num: gate['QUEUE_NUM']
    // };

    return this.restService.get(this._setGate, params);
  }

  /**
   * Метод меняет статус очереди. Входные данные в объект params:
   *
   * id_gate_queue - id очереди
   * id_suppler - id поставщика
   * status – статус
   * userid = NULL – id пользователя изменившего запись
   *
   * @param gate - данные ворот из автозаказа
   * @param status - статус в очереди, который будет выставлен
   * @returns {any|any}
   */
  public setQueue(gate: any, status: number): Observable<any> {
    const params: any = {};
    params.gate_id = gate['IDRECEIVINGZONE'];
    params.gate_queue_id = gate['GATE_QUEUE_ID'];
    params.status = status;

    if (gate['STATUS'] === 2) {
      params.message = gate['QUEUE_NUM'] + '__к__оператору';
    }

    return this.restService.get(this._setGate, params);
  }
}
