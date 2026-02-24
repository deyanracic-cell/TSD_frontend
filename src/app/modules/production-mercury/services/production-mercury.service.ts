import { Injectable } from '@angular/core';
import { UrlModels } from '../../../models/urls.model';
import { RestService } from '../../shared/services/rest.service';
import { Observable } from 'rxjs/Rx';
import { ApiBaseResponse } from 'app/modules/shared/models/api.model';
import { ActiveDocument } from '../interfaces/active-document.interface';
import { ProductionDocument } from '../interfaces/production-document.interface';

@Injectable()
export class ProductionMercuryService {
  internalOrder: Object;
  activeDocument: ActiveDocument;

  constructor (
    private _restService: RestService
  ) {}

  createDocument(order = '', flag: boolean): Observable<Object> {
    const params: Object = {
      userid: this._restService.auth.id,
      status: 'R',
      order: order,
      mercury: flag,
    };
    return this._restService.post(UrlModels.apiProduction, params);
  }

  getDocument(docNum = null): Observable<ProductionDocument> {
    if (!docNum) {
      docNum = this.activeDocument['number'];
    }
    return this._restService.get(this.createUrl([docNum]));
  }

  getActiveDocument(flag: boolean): Observable<Object> {
    return this._restService.get(UrlModels.pgpActiveDocument(this._restService.auth.id, flag));
  }

  getInternalOrders(): Observable<Object> {
    const now = new Date;
    const date = now.getFullYear() +
      ('0' + (now.getMonth() + 1)).substr(-2) +
      ('0' + now.getDate()).substr(-2);
    return this._restService.get(UrlModels.apiGetInternalOrders.replace('{date}', date));
  }

  addOrChangeDocumentLine(barcode: string, quantity: number, flowMode: boolean): Observable<Object> {
    const params: Object = {
      userid: this._restService.auth.id,
      barcode: barcode,
      quantity: quantity,
      flowMode: flowMode,
    };
    return this._restService.post(this.createUrl([this.activeDocument['number'], 'wares']), params);
  }

  removeDocumentLine(wareBarcode: string, pallet: string): Observable<ApiBaseResponse> {
    const params: Object = {
      userid: this._restService.auth.id,
      barcode: wareBarcode,
      pallet: pallet
    };
    return this._restService.delete(this.createUrl([this.activeDocument['number'], 'wares']), params);
  }

  addPallet(pallet: string): Observable<ApiBaseResponse> {
    const params: Object = {
      userid: this._restService.auth.id,
      pallet: pallet
    };
    return this._restService.post(this.createUrl([this.activeDocument['number'], 'pallet']), params);
  }

  removePallet(pallet: string): Observable<ApiBaseResponse> {
    const params: Object = {
      userid: this._restService.auth.id,
      pallet: pallet
    };
    return this._restService.delete(this.createUrl([this.activeDocument['number'], 'wares']), params);
  }

  changeDocumentStatus(status = 1): Observable<Object> {
    return this._restService.put(this.createUrl([this.activeDocument['number']]), { status: status });
  }

  removeDocument(): Observable<Object> {
    return this._restService.delete(this.createUrl([this.activeDocument['number']]));
  }

  clearServiceStorage(): void {
    delete this.activeDocument;
  }

  private createUrl (params: Array<string>): string {
    const url: Array<string> = [UrlModels.apiProduction];
    for (const item of params) {
      url.push(item);
    }
    return url.join('/')
  }

}
