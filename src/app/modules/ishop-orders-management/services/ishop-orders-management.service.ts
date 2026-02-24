import { Injectable } from '@angular/core';
import { RestService } from '../../shared/services/rest.service';
import { Observable } from 'rxjs';
import { UrlModels } from '../../../models/urls.model';
import { map } from 'rxjs/operators';
import { hmsResponseHandler } from '../../../helpers/hmsHandler';

@Injectable()
export class IshopOrdersManagementService {

  constructor(
    private restService: RestService,
  ) { }

  getOrders(): Observable<any> {
    return this.restService.get(UrlModels.apiIshopOrdersManagementGetOrders)
      .pipe(map(hmsResponseHandler), map(data => data['result']));
  }

  deletePicking(picking_id: string): Observable<any> {
    return this.restService.post(UrlModels.apiIshopOrdersManagementDeletePicking, {picking_id})
      .pipe(map(hmsResponseHandler), map(data => data['result']));
  }
}
