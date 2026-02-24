import { Injectable } from '@angular/core';
import { UrlModels } from '../../../models/urls.model';
import { Observable } from 'rxjs/Observable';
import { RestService } from '../../shared/services/rest.service';

@Injectable()
export class PlanogramParametersService {

  constructor(
    private restService: RestService
  ) { }

  getPlanogramParameters(barcode: string): Observable<Object> {
    return this.restService.get(UrlModels.apiPlanogramParameters + barcode);
  }

  setPlanogramParameters(params: Object): Observable<Object> {
    return this.restService.post(UrlModels.apiPlanogramParameters, {...params, userid: this.restService.auth['id']});
  }

  delPlanogramParameters(code: string, site: string): Observable<Object> {
    const params = {
      code: code,
      barcode: site,
    };
    return this.restService.post(UrlModels.apiPlanogramParameters + 'del', params);
  }
}
