import { Injectable } from '@angular/core';
import { RestService } from '../../shared/services/rest.service';
import { UrlModels } from '../../../models/urls.model';
import { map } from 'rxjs/operators';
import { hmsResponseHandler } from '../../../helpers/hmsHandler';

@Injectable()
export class WaresInfoService {
  constructor(
    private _restService: RestService
  ) {}

  get auth() {
    return this._restService.auth;
  }

  public apiPromo(barcode: string) {
    return this._restService.get(UrlModels.promo.replace('{barcode}', barcode));
  }

  public apiRest(barcode: string) {
    return this._restService.get(UrlModels.rest.replace('{barcode}', barcode));
  }

  public apiSales(barcode: string) {
    return this._restService.get(UrlModels.sales.replace('{barcode}', barcode));
  }

  public getParametersInfo(barcode: string) {
    return this._restService
      .get(UrlModels.parametersWaresInfo + barcode);
  }

  public getTaskRefill(code: string) {
    return this._restService
      .get( UrlModels.wares.replace(':controller', code), {code: code});
  }

  public getRestSiteInfo(code: string) {
    return this._restService.get(
      UrlModels.wares_rest_site.replace(':controller', code),
      {code: code, userid: this._restService.auth['id']}
    ).pipe(map(hmsResponseHandler));
  }
}
