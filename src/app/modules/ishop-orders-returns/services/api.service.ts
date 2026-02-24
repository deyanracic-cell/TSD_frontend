import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ReturnableOrder, ReturnableOrderResponse } from '../interfaces/returnable-order.interface';
import { RestService } from 'app/modules/shared/services/rest.service';
import { hmsResponseHandler } from 'app/helpers/hmsHandler';
import { map } from 'rxjs/operators';
import { camelize } from 'app/helpers/utils';
import {
  NonReturnableItem,
  NonReturnableItems,
  OrderReturn,
  OrderReturnItem,
  OrderReturnResponse
} from '../interfaces/order-return.interface';
import { OrderReturnStatus } from '../interfaces/order-return-status.enum';

@Injectable()
export class ApiService {

  private basePath = 'api/e-shop/order-returns';

  constructor(
    private rest: RestService
  ) { }

  get userId () {
    return this.rest.auth.id;
  }

  getReturnableOrders(): Observable<ReturnableOrderResponse> {
    return this.rest.get(`${this.basePath}/returnable-orders/`)
      .pipe(
        map(hmsResponseHandler),
        map(res => camelize(res) as ReturnableOrderResponse),
      );
  }


  /**
   * Создание возврата товара.
   *
   * @param {string} orderId - Идентификатор возвращаемого заказа.
   * @param {number} userId - Идентификатор пользователя.
   * @return {Observable<ReturnableOrderResponse>} - Заявка на возврат.
   */
  createOrderReturn(orderId: string): Observable<OrderReturn> {
    const data = {
      "order_id": orderId,
      "user_id": this.userId
    };
    return this.rest.post(`${this.basePath}/`, data)
      .pipe(
        map(hmsResponseHandler),
        map(res => camelize(res) as OrderReturnResponse),
        map(res => res.data),
      );
  }

  /**
   * Получить информацию по возврату заказа.
   *
   * @param {string} orderReturnId - Идентификатор возврата заказа.
   * @return {Observable<OrderReturn>} Возврат заказа.
   */
  getOrderReturn(orderReturnId: string): Observable<OrderReturn> {
    return this.rest.get(`${this.basePath}/${orderReturnId}/`)
      .pipe(
        map(hmsResponseHandler),
        map(res => camelize(res) as OrderReturnResponse),
        map(res => res.data),
      );
  }

  /**
   * Добавление товара в возврат заказа.
   *
   * @param {OrderReturn} orderReturn - Идентификатор возврата заказа.
   * @param {OrderReturnItem} item - Возвращаемый товар.
   * @param {number} quantity - Количество товара для возврата.
   * @return {Observable<OrderReturn>} Возврат заказа с добавленным товаром.
   */
  addWareToReturn(orderReturn: OrderReturn, item: OrderReturnItem, quantity: number): Observable<OrderReturn> {
    const data = {
      "ware_code": item.code,
      "quantity": quantity,
      "user_id": this.userId,
    };
    return this.rest.post(`${this.basePath}/${orderReturn.id}/items/`, data)
      .pipe(
        map(hmsResponseHandler),
        map(res => camelize(res) as OrderReturnResponse),
        map(res => res.data),
      );
  }

  /**
   * Отмена возврата товара.
   *
   * @param {OrderReturn} orderReturn - Идентификатор возврата заказа.
   * @return {Observable<OrderReturn>} Возврат заказа с добавленным товаром.
   */
  cancelOrderReturn(orderReturn: OrderReturn): Observable<OrderReturn> {
    return this.rest.delete(`${this.basePath}/${orderReturn.id}/`)
      .pipe(
        map(hmsResponseHandler),
        map(res => camelize(res) as OrderReturnResponse),
        map(res => res.data),
      );
  }

  /**
   * Завершение оформления возврата заказа
   *
   * @param {OrderReturn} orderReturn - объект возварата заказа, который мы хотим закрыть.
   * @param {OrderReturnStatus} orderStatus - устанавливаемый статус
   * @return {Observable<OrderReturn>} - возврат заказа после закрытия.
   */
  closeOrderReturn(orderReturn: OrderReturn, orderStatus: OrderReturnStatus): Observable<OrderReturn> {
    return this.rest.patch(`${this.basePath}/${orderReturn.id}/`, {"status": orderStatus})
      .pipe(
        map(hmsResponseHandler),
        map(res => camelize(res) as OrderReturnResponse),
        map(res => res.data),
      );
  }

  getNonReturnableItems(): Observable<NonReturnableItem> {
    return this.rest.get(`${this.basePath}/non-returnable-items`)
      .pipe(
        map(hmsResponseHandler),
        map(res => camelize(res) as NonReturnableItems),
        map(res => res.data)
      )
  }
}
