import { Injectable } from '@angular/core';
import { RestService } from '../../shared/services/rest.service';
import { UrlModels } from '../../../models/urls.model';
import { Observable } from 'rxjs/Observable';
import { map, tap } from 'rxjs/operators';
import { hmsResponseHandler } from '../../../helpers/hmsHandler';
import { OrdersResponse } from '../models/orders-response.model';
import { camelize } from 'app/helpers/utils';
import { OrderChequeCreateResponse } from '../models/order-cheque-create-response';
import { Order } from '../models/order.model';

@Injectable()
export class IshopOrdersBoxesService {

  constructor(
    private restService: RestService,
  ) { }

  get user_id() {
    return this.restService.auth.id;
  }

  getBoxes(order_id: string): Observable<any> {
    return this.restService.get(UrlModels.apiIshopCollectingGetBoxes, {
      user_id: this.user_id,
      order_id: order_id
    }).pipe(map(hmsResponseHandler));
  }

  getCompleteOrders(): Observable<any> {
    return this.restService.get(UrlModels.apiIshopCollectingCompleteOrders)
      .pipe(map(hmsResponseHandler));
  }

  getOrdersByStatus(status: string, limit: number, offset: number, startDate = "", endDate = ""): Observable<OrdersResponse> {
    const params = {
      status,
      limit,
      offset,
      start_date: startDate,
      end_date: endDate,
    }
    return this.restService.get(`${UrlModels.apiIshopCollecting}/orders/`, params)
      .pipe(
        map(hmsResponseHandler),
        map(res => camelize(res) as OrdersResponse),
      );
  }

  /**
   * Выполняет запрос на выдачу заказа.
   *
   * @param order Заказ для выдачи.
   * @returns Поток данных типа Order после выполнения запроса.
   */
  issueOrder(order: Order): Observable<Order> {
    return this.restService.post(
      `${UrlModels.apiIshopCollecting}/orders/${order.id}/issue`,
      { user_id: this.user_id }
    )
    .pipe(
      map(hmsResponseHandler),
      map(res => camelize(res).data as Order),
    );
  }

  /**
   * Выполняет запрос на расформирование скомплектованного заказа.
   *
   * @param order Заказ для выдачи.
   * @returns Поток данных типа Order после выполнения запроса.
   */
  unpackOrder(order: Order): Observable<Order> {
    return this.restService.post(
      `${UrlModels.apiIshopCollecting}/orders/${order.id}/unpack`,
      { user_id: this.user_id }
    )
    .pipe(
      map(hmsResponseHandler),
      map(res => camelize(res).data as Order),
    );
  }

  chequeOrders(orders: Array<string>): Observable<Object> {
    return this.restService.get(UrlModels.apiIshopCollectingGetCheques, {user_id: this.user_id})
      .pipe(map(hmsResponseHandler));
  }

  /**
   * Вызывает формирование мягкого чека для указанного заказа.
   * @param orderId идентификатор заказа.
   * @returns поток с данными заказа.
   */
  createCheque(orderId: string): Observable<OrderChequeCreateResponse> {
    return this.restService.post(
      UrlModels.apiIshopCollecting + `/orders/${orderId}/cheque`,
      {
        user_id: this.user_id
      }
    ).pipe(
      map(res => camelize(res) as OrderChequeCreateResponse),
      map(hmsResponseHandler),
      tap(res => {
        if (res.error) throw new Error(res.message)
      }),
    )
  }
}
