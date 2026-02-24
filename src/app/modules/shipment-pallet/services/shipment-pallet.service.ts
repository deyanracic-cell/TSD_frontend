import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ResponseInterface } from '../../../models/response.model';
import { RestService } from '../../shared/services/rest.service';
import { UrlModels } from '../../../models/urls.model';
import { hmsResponseHandler } from '../../../helpers/hmsHandler';
import { map } from 'rxjs/operators';

@Injectable()
export class ShipmentPalletService {

  constructor(private restService: RestService) { }

  get userId() {
    return this.restService.auth['id'];
  }

  getShipmentPallet(barcode: string): Observable<ResponseInterface> {
    return this.restService.get(UrlModels.apiShipmentPalletBarcode(barcode))
      .pipe(map(hmsResponseHandler));
  }

  postShipmentPallet(barcode: string, pallets: string[]): Observable<ResponseInterface> {
    return this.restService.post(UrlModels.apiShipmentPalletBarcode(barcode), {pallets: pallets})
      .pipe(map(hmsResponseHandler));
  }

  deleteShipmentPallet(barcode: string, pallets: string[] = null): Observable<ResponseInterface> {
    return this.restService.delete(UrlModels.apiShipmentPalletBarcode(barcode), pallets ? {pallets: pallets} : {})
      .pipe(map(hmsResponseHandler));
  }
}
