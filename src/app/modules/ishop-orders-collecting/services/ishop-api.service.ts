import { Injectable } from '@angular/core';
import { BuyerInfoService } from 'app/modules/shared/services/buyer-info.service';
import { RestService } from 'app/modules/shared/services/rest.service';
import { Observable } from 'rxjs';
import {OrderStatusResponse, PickingResponse} from '../interfaces/picking.interface';
import { camelize } from 'app/helpers/utils';
import { map } from 'rxjs/operators';
import { AvailableOrdersResponse } from '../interfaces/available-order';
import { PickingRouteResponse, RouteOrders } from '../interfaces/route-orders.interface';
import { hmsResponseHandler } from 'app/helpers/hmsHandler';
import { PickingZonesResponse } from '../interfaces/picking-zone.interface';
import { PickingCompletedOrdersResponse } from '../interfaces/picking-completed-orders';
import { ApiBaseResponse } from 'app/modules/shared/models/api.model';
import { PickingOrdersBoxCreateRequest } from '../interfaces/create-picking-request.interface';


@Injectable()
export class IShopApiService {
  private userId: number;
  private baseUrl = "/api/e-shop"

  constructor(
    private rest: RestService,
    private buyerInfo: BuyerInfoService,
  ) {
    this.userId = this.rest.auth.id;
  }

  public createPicking(ordersWithBox: PickingOrdersBoxCreateRequest[]): Observable<PickingResponse> {
    const url = `${this.baseUrl}/pickings`;
    const params = {
      user_id: this.userId,
      orders: ordersWithBox,
    }

    return this.rest.post(url, params)
      .pipe(
        map(hmsResponseHandler),
        map(res => camelize(res) as PickingResponse),
      );
  }

  public getPicking(pickingId: string): Observable<PickingResponse> {
    const url = `${this.baseUrl}/pickings/${pickingId}`;
    return this.rest.get(url)
      .pipe(
        map(hmsResponseHandler),
        map(res => camelize(res) as PickingResponse),
      );
  }

  public cancelOrder(orderId: string): Observable<PickingResponse> {
    const url = `${this.baseUrl}/orders/${orderId}/cancel`;
    return this.rest.post(url)
      .pipe(
        map(hmsResponseHandler),
        map(res => camelize(res) as PickingResponse),
      );
  }

  public getActivePicking(): Observable<PickingResponse> {
    const url = this.baseUrl + '/pickings/active';
    return this.rest.get(url, { 'user_id': this.userId })
      .pipe(
        map(hmsResponseHandler),
        map(res => camelize(res) as PickingResponse),
      );
  }

  public getAvailableOrders(): Observable<AvailableOrdersResponse> {
    return this.rest.get(this.baseUrl + '/get-available-orders', { user_id: this.userId })
      .pipe(
        map(hmsResponseHandler),
        map(res => this.convertTimeSlotStringsToDate(res)),
      );
  }

  private convertTimeSlotStringsToDate(availableOrders: AvailableOrdersResponse): AvailableOrdersResponse {

    availableOrders.data.orders.forEach(order => order.timeSlot = {start: this.parseTimeSlot(order.TIME_SLOTE_START),
     end: this.parseTimeSlot(order.TIME_SLOTE_END)});

    return availableOrders;
  }



  public parseTimeSlot(timeSlot: string): Date {
    const [date, time] = timeSlot.split(' ');
    const formattedDate = date.split('.').reverse().join('-');
    const dateTimeString = `${formattedDate}T${time}`;
    return new Date(dateTimeString);
  }

  public getPickingRoute(pickingId: string): Observable<PickingRouteResponse> {
    return this.rest.get(`${this.baseUrl}/pickings/${pickingId}/route`, { user_id: this.userId })
      .pipe(map(hmsResponseHandler))
      .pipe(map(res => camelize(res)));
  }

  public getPickingZones(pickingId: string): Observable<PickingZonesResponse> {
    return this.rest.get(`${this.baseUrl}/pickings/${pickingId}/zones`, { user_id: this.userId })
      .pipe(map(hmsResponseHandler))
      .pipe(map(res => camelize(res)));
  }

  public postPickingZones(pickingId: string, zonesId: string[]): Observable<PickingZonesResponse> {
    return this.rest.post(`${this.baseUrl}/pickings/${pickingId}/zones`,
      {
        user_id: this.userId,
        zones_id: zonesId
      }
    )
      .pipe(map(hmsResponseHandler))
      .pipe(map(res => camelize(res)));
  }

  public getPickingCompletedOrders(pickingId: string): Observable<PickingCompletedOrdersResponse> {
    return this.rest.get(`${this.baseUrl}/pickings/${pickingId}/completed-orders`)
      .pipe(map(hmsResponseHandler))
      .pipe(map(res => camelize(res)));
  }

  public closePicking(pickingId: string): Observable<ApiBaseResponse> {
    return this.rest.put(`${this.baseUrl}/pickings/${pickingId}/close`, {})
      .pipe(map(hmsResponseHandler))
      .pipe(map(res => camelize(res)));
  }

  public addPickingWare(
    pickingId: string,
    id: string,
    boxBarcode: string,
    wareCode: string,
    wareBarcode: string,
    quantity: number,
    mark = "",
    markType = ""
    ): Observable<PickingResponse> {
    return this.rest.post(`${this.baseUrl}/pickings/${pickingId}/wares`, {
      id: id,
      box_barcode: boxBarcode,
      ware_code: wareCode,
      ware_barcode: wareBarcode,
      quantity: quantity,
      mark: mark,
      mark_type: markType
    }).pipe(map(hmsResponseHandler))
      .pipe(map(res => camelize(res)));
  }

  /**
 * Добавляет замену товара в отборку.
 *
 * @param pickingId Идентификатор отборки.
 * @param id Идентификатор отбираемого заказа.
 * @param boxBarcode Штрихкод коробки.
 * @param wareCode Код заменяемого товара.
 * @param replaceWareCode Код товара замены.
 * @param replaceWareBarcode Штрихкод товара замены.
 * @param quantity Добавляемое количество заменяемого товара.
 * @returns Observable<PickingResponse>, ответ запроса замены товара.
 */
  public addPickingWareReplace(
    pickingId: string,
    id: string,
    boxBarcode: string,
    wareCode: string,
    replaceWareCode: string,
    replaceWareBarcode: string,
    quantity: number,
    mark = "",
    markType = ""
  ): Observable<PickingResponse> {
    return this.rest.post(`${this.baseUrl}/pickings/${pickingId}/wares/replace`, {
      id: id,
      box_barcode: boxBarcode,
      ware_code: wareCode,
      replace_ware_code: replaceWareCode,
      replace_ware_barcode: replaceWareBarcode,
      quantity: quantity,
      mark: mark,
      mark_type: markType
    }).pipe(map(hmsResponseHandler))
      .pipe(map(res => camelize(res)));
  }

  public resetPickingWare(pickingId: string, id: string, wareCode: string): Observable<PickingResponse> {
    const url = `${this.baseUrl}/pickings/${pickingId}/wares/reset`;
    return this.rest.post(
      url,
      {
        id: id,
        ware_code: wareCode
      })
      .pipe(
        map(hmsResponseHandler),
        map(res => camelize(res) as PickingResponse),
      );
  }

  public getOrderStatus$(orderId: string): Observable<OrderStatusResponse> {
    const url = `${this.baseUrl}/orders/${orderId}/status`
    return this.rest.get(url, {'user_id': this.userId.toString() })
  }

}
