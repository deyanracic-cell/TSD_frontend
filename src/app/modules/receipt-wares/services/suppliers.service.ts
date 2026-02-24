import {Injectable} from '@angular/core';
import {UrlModels} from 'app/models/urls.model';
import {Observable} from 'rxjs/Rx';
import {RestService} from "../../shared/services/rest.service";
import {IHttpFixSupplierResponse, IHttpGetOrderByNumber, IHttpGetSuppliersResponse, ISupplier} from "../models/suppliers-models";


@Injectable({
  providedIn: 'root'
})
export class ApiSuppliersService {

  constructor(private rest: RestService) {
  }

  findSuppliersByValue(sup_name, limit = 30): Observable<IHttpGetSuppliersResponse> {
    return this.rest.get(UrlModels.apiGetSuppliers, {name: sup_name, limit: limit});
  }

  fixArrivalTime(supplier: ISupplier): Observable<IHttpFixSupplierResponse> {
    return this.rest.post(UrlModels.apiSupplierArrival, {guid: supplier.guid, date: supplier.arrivalDate.toISOString()});
  }

  findOrderByNumber(orderNumber: string): Observable<IHttpGetOrderByNumber> {
    return this.rest.get(UrlModels.apiGetOrder, {number: orderNumber});
  }


}
