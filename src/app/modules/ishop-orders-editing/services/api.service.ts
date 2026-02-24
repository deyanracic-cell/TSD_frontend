import {Injectable} from "@angular/core";
import {RestService} from "../../shared/services/rest.service";
import {Observable} from "rxjs";
import {
  EditingOrderResponse,
  ItemChange,
  NonEditableItemResponse,
  NonEditableItems,
  Order,
  OrderEditing,
  OrderEditingResponse,
  OrderResponse,
} from "../interfaces/editing-order.interface";
import {map} from "rxjs/operators";
import {hmsResponseHandler} from "../../../helpers/hmsHandler";
import {camelize} from "../../../helpers/utils";


@Injectable()
export class ApiService {
  private _baseUrl = 'api/e-shop/order-editing';

  constructor(
    private _rest: RestService
  ) {
  }

  get userId() {
    return this._rest.auth.id;
  }

  public getEditingOrders(limit: number, offset: number): Observable<EditingOrderResponse> {
    const params = {
      limit: limit,
      offset: offset
    }

    return this._rest.get(`${this._baseUrl}/available-orders/`, params)
      .pipe(
        map(hmsResponseHandler),
        map(res => camelize(res) as EditingOrderResponse),
      );
  }

  public getActiveEditing(): Observable<OrderEditing> {
    const params = {
      user_id: this.userId,
    }
    return this._rest.get(`${this._baseUrl}/active/`, params)
      .pipe(
        map(hmsResponseHandler),
        map(res => camelize(res) as OrderEditingResponse),
        map(res => res.data)
      );
  }

  public startEditingOrder(orderId: string): Observable<OrderEditing> {
    const body = {
      order_id: orderId,
      user_id: this.userId,
    }
    return this._rest.post(`${this._baseUrl}/`, body)
      .pipe(
        map(hmsResponseHandler),
        map(res => camelize(res.data) as OrderEditing)
      )
  }

  public getNonEditableItems(): Observable<NonEditableItems> {
    return this._rest.get(`${this._baseUrl}/non-editable-items/`)
      .pipe(
        map(hmsResponseHandler),
        map(res => camelize(res) as NonEditableItemResponse),
        map(res => res.data)
      )
  }

  public getOrder(editingId: string): Observable<Order> {
    return this._rest.get(`${this._baseUrl}/${editingId}/`).pipe(
      map(hmsResponseHandler),
      map(res => camelize(res) as OrderResponse),
      map(res => res.data)
    )
  }

  public addWareToOrder(editingId: string, editingItem: ItemChange): Observable<Order> {
    const body = {
      ware_code: editingItem.wareCode,
      quantity: editingItem.quantity,
      mark: editingItem.mark,
      mark_type: editingItem.mark_type,
    }
    return this._rest.post(`${this._baseUrl}/${editingId}/item/`, body)
      .pipe(
        // map(hmsResponseHandler),
        map(res => camelize(res) as OrderResponse),
        map(res => res.data)
      )
  }

  public closeOrderEditing(editingId: string): Observable<void> {
    return this._rest.patch(`${this._baseUrl}/${editingId}/`)
      .pipe(
        map(hmsResponseHandler)
      )
  }

  public cancelOrderEditing(editingId: string): Observable<void> {
    return this._rest.delete(`${this._baseUrl}/${editingId}/`)
      .pipe(
        map(hmsResponseHandler),
      )
  }
}

