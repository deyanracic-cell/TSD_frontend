import { Injectable } from '@angular/core';
import { RestService } from '../../shared/services/rest.service';
import { Observable } from 'rxjs/Rx';
import { UrlModels } from '../../../models/urls.model';

@Injectable()
export class PickingGoodsApiService {

  activePallet: Array<any>;
  virtualPallet: string;
  idleTimeout = 60 * 20;

  constructor(private restService: RestService) {
    this.activePallet = [];
  }

  activeTask(): Observable<any> {
    return this.restService.get(UrlModels.apiPickingGoodsApiActiveTask, { user_id: this.restService.auth.id })
  }

  createTask(code: any = ''): Observable<any> {
    const params: Object = {
      user_id: this.restService.auth.id,
      code: code,
    };
    return this.restService.post(UrlModels.apiPickingGoodsApiCreateTask, params);
  }

  next(): Observable<any> {
    return this.restService.get(UrlModels.apiPickingGoodsApiNext, { user_id: this.restService.auth.id });
  }

  relocateWares(wareCode: string, amount: string): Observable<any> {
    const params: Object = {
      user_id: this.restService.auth.id,
      ware_code: wareCode,
      amount: amount,
    };
    return this.restService.post(UrlModels.apiPickingGoodsApiRelocateWare, params);
  }

  closeTask(): Observable<any> {
    return this.restService.post(UrlModels.apiPickingGoodsApiCloseTask, { user_id: this.restService.auth.id });
  }

  newVirtualPallet(): Observable<any> {
    return this.restService.post(UrlModels.apiPickingGoodsApiNewVirtualPallet, { user_id: this.restService.auth.id });
  }

  noPallet(): Observable<any> {
    return this.restService.post(UrlModels.apiPickingGoodsApiNotPallet, { user_id: this.restService.auth.id });
  }

  notEnoughWare(wareCode: string, palletBarcode): Observable<any> {
    const params: Object = {
      user_id: this.restService.auth.id,
      pallet_barcode: palletBarcode,
      ware_code: wareCode,
    };
    return this.restService.post(UrlModels.apiPickingGoodsApiNotEnoughWare, params);
  }

  removeWare(ware_code: any, amount: any): Observable<any> {
    const params: Object = {
      user_id: this.restService.auth.id,
      ware_code: ware_code,
      amount: amount,
    };
    return this.restService.post(UrlModels.apiPickingGoodsApiRemoveWare, params);
  }

  relocateWareToPallet(pallet_barcode: string, ware_code: string, amount: any): Observable<any> {
    const params: Object = {
      user_id: this.restService.auth.id,
      pallet_barcode: pallet_barcode,
      ware_code: ware_code,
      amount: amount,
    };
    return this.restService.post(UrlModels.apiPickingGoodsApiRelocateWareToPallet, params);
  }

  waresAction(wares: any, remove = true): Observable<any> {
    const params: Object = {
      user_id: this.restService.auth.id,
      wares: wares,
      remove: remove,
    };
    return this.restService.post(UrlModels.apiPickingGoodsApiWaresAction, params);
  }

  pausePicking(): Observable<any> {
    return this.restService.post(UrlModels.apiPickingGoodsApiPause, { user_id: this.restService.auth.id });
  }

  resumePicking(): Observable<any> {
    return this.restService.post(UrlModels.apiPickingGoodsApiResume, { user_id: this.restService.auth.id });
  }

  clearCache(): Observable<any> {
    return this.restService.post(UrlModels.apiPickingGoodsApiClearCache, { user_id: this.restService.auth.id });
  }

  /**
   * Метод-декодер сообщения из QR-кода
   * @param str - строка QR-кода
   * @returns {any}
   */
  getDecodeString(str: string): string {
    return window['untip'](str);
  }

  setActivePallet(pallet: any) {
    this.activePallet['pallet_barcode'] = pallet.pallet_barcode;
    this.activePallet['pallet_code'] = pallet.pallet_code;
    this.activePallet['site_name'] = pallet.site_name;
    this.activePallet['position'] = pallet.position;
    this.activePallet['site_barcode'] = pallet.site_barcode;
    this.activePallet['wares'] = [];
    for (const ware of  pallet.wares) {
      ware.picking = 0;
      ware.total = parseFloat(ware.total_count);
      // ware.rest = parseFloat(ware.rest);
      this.activePallet['wares'].push(ware);
    }
  }
}
