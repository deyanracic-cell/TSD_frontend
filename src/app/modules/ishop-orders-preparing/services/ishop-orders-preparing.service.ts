import { Injectable } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { UrlModels } from '../../../models/urls.model';
import { map } from 'rxjs/operators';
import { hmsResponseHandler } from '../../../helpers/hmsHandler';
import { RestService } from '../../shared/services/rest.service';
import { PreparingOrder } from '../models/order.model';

@Injectable()
export class IshopOrdersPreparingService {

  constructor(private restService: RestService) { }

  getPreparedOrders(): Observable<PreparingOrder> {
    return this.restService.get(UrlModels.apiIshopCollectingPreparedOrders)
      .pipe(map(hmsResponseHandler));
  }

  prepareOrder(orderId: string): Observable<any> {
    return this.restService.post(UrlModels.apiIshopCollectingPrepareOrder, {order_id: orderId, user_id: this.restService.auth['id']})
      .pipe(map(hmsResponseHandler));
  }
}
