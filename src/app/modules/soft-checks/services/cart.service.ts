import { Injectable } from '@angular/core';
import { RestService } from '../../shared/services/rest.service';
import { Observable } from 'rxjs/Observable';

import { Day } from '../components/check-list/check-list.component';

@Injectable()
export class CartService {

    // private TEST_SERVER_URL = 'http://rn-hms-mobile.samberi.com:8090/';
    // private TEST_POSTGES_URL = 'http://localhost:8099/';

    private URL_GET_WARES_INFO = 'api/buyer-info/{barcode}';
    private URL_REMOVE_WARES = 'api/check/remove';
    private URL_GET_WARES_LIST = 'api/check/get-check-info';
    private URL_GET_CHECK_LIST = 'api/check/list';
    private URL_CREATE_CHECK = 'api/check/create';
    private URL_SEND_WARES = 'api/check/send-wares';

    private _prefix: string;
    get prefix(): string { return this._prefix; }
    set prefix(value: string) { this._prefix = value; }

    private _lastWares: Object;
    get lastWares(): Object { return this._lastWares; }
    set lastWares(value: Object) { this._lastWares = value; }

    private _activeCheck: Object
    get activeCheck(): Object { return this._activeCheck }
    set activeCheck(value: Object) { this._activeCheck = value }

    private _checks: Array<Object>
    get checks(): Array<Object> { return this._checks }
    set checks(value: Array<Object>) { this._checks = value }

    private _waresList: Array<Object>;
    get waresList(): Array<Object> { return this._waresList; }
    set waresList(array: Array<Object>) { this._waresList = array; }
    pushInWaresList(value: Object = this._lastWares) {
      const idx = this._waresList.findIndex( item => item['barcode'] === value['barcode'])
      if (idx === -1) {
        this._waresList.push(value);
        this._lastWares = value
      } else {
        const amount = this._waresList[idx]['amount'] + value['amount']
        this._waresList[idx] = value;
        this._waresList[idx]['amount'] = amount
        this._lastWares = this._waresList[idx]
      }
    }
    popFromWaresList(code: string) {
        for (const item of this._waresList) {
            if (item['barcode'] === code) {
                const idx: number = this._waresList.indexOf(item);
                this._waresList.splice(idx, 1);
            }
        }
    }
    decrementAmountOfWares(wares: Object = this._lastWares): void {
      const idx = this._waresList.findIndex( item => item['barcode'] === wares['barcode'])
      this._waresList[idx]['amount'] -= 1
    }
    getWaresDataFromWarsList(waresFromComponent: Object): Object {
      for (const wares of this._waresList) {
        if (waresFromComponent['barcode'] === wares['barcode']) {
          return wares;
        }
      }

      return null;
    }

    constructor(
        private restService: RestService
    ) {
      this.init()
    }

    private init(): void {
      this._waresList = [];
      this._lastWares = {
          measure_code: '',
          price: 0,
          waresamount: 0,
          waresbarcode: '',
          warescode: '',
          waresname: '',
          waressumma: 0
      };
      this._activeCheck = {}
      this._checks = [];
    }

    getBuyerInfo(barcode: string): Observable<Object> {
        return this.restService.get( this.URL_GET_WARES_INFO.replace('{barcode}', barcode) );
    }

    removeWaresFromList(wares: Object): Observable<Object> {
        const params: Object = {
            cheque_id: wares['cheque_id'],
            product_code: wares['product_code']
        }

        return this.restService.post(this.URL_REMOVE_WARES, params);
    }

    removeWaresFromLocalList(wares: Object): void {
      for (const item of this._waresList) {
        if (item['code'] === wares['code']) {
          this._waresList.splice(this._waresList.indexOf(item), 1);
        }
      }
    }

    /**
     * Method get info about check.
     * @param checkId check barcode
     */
    getWaresList(checkId: string): Observable<Object> {
        const params: Object = {
            checkId: checkId
        }

        return this.restService.get(this.URL_GET_WARES_LIST, params)
    }

    getCheckList(day: Day): Observable<Object> {
      const params: Object = {
        userId: this.restService.auth.id
      }

      if (day === Day.today) {
        params['day'] = 'today'
      } else {
        params['day'] = 'yersterday'
      }

      return this.restService.get(this.URL_GET_CHECK_LIST, params)
    }

    createCheck(): Observable<Object> {
      const params: Object = {
        userId: this.restService.auth.id,
        status: '0'
      }

      return this.restService.post(this.URL_CREATE_CHECK, params)
    }

    sendWaresToCheck(): Observable<Object> {
      const params: Object = {
        userId: this.restService.auth.id,
        waresList: this.waresList
      }

      return this.restService.post(this.URL_SEND_WARES, params)
    }

}
