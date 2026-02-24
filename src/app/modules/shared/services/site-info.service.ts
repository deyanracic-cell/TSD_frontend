import { Injectable } from '@angular/core';
import { RestService } from './rest.service';
import { UrlModels } from '../../../models/urls.model';
import { Observable } from 'rxjs/Observable';

@Injectable()
export class SiteInfoService {

    private _site: any;
    get site(): any { return this._site; }
    set site(value: any) { this._site = value; }

    private _rows: Array<Object>;
    get rows(): Array<Object> { return this._rows; }
    set rows(value: Array<Object>) { this._rows = value; }

    constructor(
        private _restService: RestService
    ) {
        this._rows = [];
    }

    public getListMp(barcode: string) {
        const params: Object = {
            barcode: barcode
        };

        return this._restService
            .get(UrlModels.apiMpAndPallets.replace('{barcode}', barcode), params);
    }

    public getTrashbin() {
        return this._restService
            .get(UrlModels.apiTrashBin.replace('/:controller', ''), {});
    }

    public movePalletToNewMp(palletBarcode: string, mpBarcode: string) {

        const params: Object = {
            userId: this._restService.auth.id,
            barcode: palletBarcode,
            moveToMP: mpBarcode
        };

        return this._restService
            .post(UrlModels.apiPallet.replace(':controller', 'mpchange'), params);
    }

    public movePalletToTrashbin(barcode: string) {

        const params: Object = {
            userId: this._restService.auth.id,
            barcode: barcode
        };

        return this._restService
            .post(UrlModels.apiTrashBin.replace(':controller', 'add'), params);
    }

  /**
   * Метод отправляет в 1С отсканированный список паллет в одном ряду в порядке их возрастания
   * @param sitebarcode штрихкод ряда
   * @param palletArray массив паллет (объекты; 2 поля: pallet - шк паллета, position - место в ряду)
   * @returns {Observable|any}
   */
    public movePalletInARow(sitebarcode: any, palletArray: Array<any>): Observable<any> {
      const params: any = {
        sitebarcode: sitebarcode,
        data: palletArray,
        userID: this._restService.auth.id
      };

      return this._restService.post(UrlModels.apiMovePalletInARow, params);
    }

  /**
   * Метод получает по шк местоположения ряда список паллет на нем
   * @param sitebarcode шк местоположения типа "ряд"
   * @returns {Observable|any}
   */
    public viewPalletsInARow(sitebarcode: any): Observable<any> {
      const params: any = {
        sitebarcode: sitebarcode
      };

      return this._restService.get(UrlModels.apiViewPalletsInARow.replace('{barcode}', sitebarcode), params);
    }
}
