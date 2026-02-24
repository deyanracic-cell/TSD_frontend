import { Injectable } from '@angular/core';
import { RestService } from '../../shared/services/rest.service';
import { UrlModels } from '../../../models/urls.model';
import { Observable } from 'rxjs/Observable';

@Injectable()
export class AzParamsService {
    constructor(
        private _restService: RestService
    ) {}

    public getWaresInfo(barcode: string): Observable<Object> {
         return this._restService.get(UrlModels.parametersWaresInfo + barcode);
    }

    public getTaskRefill(code: string) {
        const options = {
            code: code
        };
        return this._restService
                   .get( UrlModels.wares.replace(':controller', code), options );
    }

    public getRestSiteInfo(code: string) {
        const options = {
          code: code
        };
        return this._restService
                   .get(UrlModels.wares_rest_site
                                 .replace(':controller', code),
                        options);
    }

    public updateRefillTask(waresSet: any) {
        const params = {
            userId: this._restService.auth.id,
            waresSet: waresSet
        };
        return this._restService
                   .post(UrlModels.wares.replace('/:controller', 'correction'), params);
    }

    public setWaresPlanogramParameters(wares: any): Observable<Object> {
      const params = {
        data: [
          {
            code: wares.WCODE,
            face: wares.VISUAL_FACE,
            capacity: wares.CAPACITY,
            depth: wares.VISUAL_DEPTH,
          }
        ]
      };
      return this._restService.post(UrlModels.waresPlanogramParameters, params);
    }
}
