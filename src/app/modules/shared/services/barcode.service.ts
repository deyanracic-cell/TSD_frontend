import { Injectable, OnInit } from '@angular/core';

import { RestService } from './rest.service';
import { UrlModels } from '../../../models/urls.model';

import { Observable } from 'rxjs/Observable';
import { convertToBtoaFor1C, containsForbiddenCharsFor1CUrl } from 'app/helpers/utils';

@Injectable()
/**
 * Класс для работы со штрикодами.
 * @author Max Abzalov
 */
export class BarcodeService implements OnInit {
    private _mp: any;

    public ngOnInit(): void {
      this._mp = {};
    }

    constructor(
        private _restService: RestService
    ) {}

    get mp(): any {
      return this._mp;
    }
    set mp(value: any) {
      this._mp = value;
    }

    /**
     * Возвращает тип и краткие данные штрихкода.
     * @param barcode - штрихкод
     * @returns Observable
     */
  public identifyBarcode(barcode): Observable<any> {
      if (typeof barcode === "object") {
        barcode = barcode["value"]
      }
    let encodingType = '';
    if (containsForbiddenCharsFor1CUrl(barcode)) {
      encodingType = 'base64';
      barcode = convertToBtoaFor1C(barcode)
    }

    const params = {
      userid: this._restService.auth['id'],
      type: encodingType
    };
    return this._restService.get(UrlModels.apiBarcodeInfo.replace('{barcode}', barcode), params);
  }

}
