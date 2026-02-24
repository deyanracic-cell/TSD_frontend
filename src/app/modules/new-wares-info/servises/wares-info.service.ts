import { Injectable } from '@angular/core';
import { Observable } from 'rxjs/Observable'
import { RestService } from '../../../modules/shared/services/rest.service';
import { UrlModels } from '../../../models/urls.model';
import { WaresInfoUrls } from '../urls/wares-info.urls';

@Injectable()
export class WaresInfoService {
    constructor(
        private _restService: RestService
    ) {}

    public getShipping(wcode: any): Observable<any> {
        const params: Object = {
            wcode: wcode
        }
        return this._restService.get(WaresInfoUrls.getShipping, params)
    }

    public getDiscount(wcode: any): Observable<any> {
        const params: Object = {
            wcode: wcode
        }
        return this._restService.get(WaresInfoUrls.getDiscount, params)
    }



    public getWaresInfo(barcode: string): Observable<Object> {
        return this._restService.get(UrlModels.parametersWaresInfo + barcode);
    }

    public getTaskRefill(code: string) {
        return this._restService
                   .get( UrlModels.wares.replace(':controller', code), {code: code});
    }

    public getRestSiteInfo(code: string) {
        return this._restService
                   .get(UrlModels.wares_rest_site
                                 .replace(':controller', code),
                     {code: code} );
    }

    public updateRefillTask(waresSet: any) {
        return this._restService
          .post(UrlModels.wares.replace('/:controller', 'correction'),
            {
              userId: this._restService.auth['id'],
              waresSet: waresSet
            });
    }

    public getCurrentDataCashier(warescode) {
      /**
       * информация по товару из кассы на текущий момент
       * */
      return  this._restService.get(UrlModels.apiCurrentDataCashier.replace('{warescode}', warescode))
    }
}
