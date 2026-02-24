import { Injectable } from '@angular/core';

import { Observable } from 'rxjs/Observable';

import { RestService } from '../../shared/services/rest.service';
import { UrlModels } from '../../../models/urls.model';

@Injectable()
export class PalletMoveService {
  private _neibourPallet: any;
  private _pallet: any;

  get pallet(): any {
    return this._pallet;
  }

  set pallet(value: any) {
    this._pallet = value;
  }

  get neibourPallet(): any {
    return this._neibourPallet;
  }

  set neibourPallet(value: any) {
    this._neibourPallet = value;
  }

  constructor(private _restService: RestService) {
    this._pallet = 0;
  }

  public getPalletInfo(barcode: string): Observable<any> {
    // let urlSearchParams: URLSearchParams;
    // urlSearchParams = new URLSearchParams();
    // urlSearchParams.set('barcode', barcode);
    //
    // let options: RequestOptions;
    // options = new RequestOptions();
    // options.search = urlSearchParams;
    return this._restService
      .get(UrlModels.apiPallet.replace(':controller', 'barcode/' + barcode), {});
  }

  public getBarcodeInfo(barcode: string) {
    return this._restService
      .get(
        UrlModels.apiBarcodeInfo.replace('{barcode}', barcode),
        {barcode: barcode}
      );
  }

  public movePalletDown(barcode: string) {
    return this._restService
      .post(
        UrlModels
          .apiPallet
          .replace(':controller', 'down'),
        {
          userId: this._restService.auth['id'],
          barcode: barcode
        },
      );
  }

  public movePalletToMp(barcode: string, mpBarcode: string) {
    const params: Object = {
      userId: this._restService.auth.id,
      moveToMP: mpBarcode,
      barcode: barcode
    };
    return this._restService.post(UrlModels.apiPallet.replace(':controller', 'mpchange'), params);
  }

  /**
   * Метод перемещает паллету на новое МП на определенное местов ряду
   * @param palletBarcode - штрихкод паллеты
   * @param site - шк местоположения
   * @param position - позиция, на которую перемещается паллета
   * @returns {any|any}
   */
  public movePalletToMpInARow(palletBarcode: string, site: string, position: number): Observable<any> {
    const params: any = {
      barcode: palletBarcode,
      userId: this._restService.auth.id,
      moveToMp: site,
      position: position
    };
    return this._restService.post(UrlModels.apiMovePalletInARowSingle, params);
  }

  public makePalletMoveTask(data, guid): Observable<any> {
    return this._restService.post(UrlModels.apiMakePalletMoveTask.replace('{guid}', guid), data)
  }
  public manageTaskStatus(data, guid): Observable<any> {
    return this._restService.put(UrlModels.apiManageTasks.replace('{guid}', guid), data)
  }
  public getPalletMovingTaskData(guid): Observable<any> {
    return this._restService.get(UrlModels.apiManageTasks.replace('{guid}', guid))
  }
}
