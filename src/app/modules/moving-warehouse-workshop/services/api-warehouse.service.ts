import { Injectable } from '@angular/core';
import { UrlModels } from 'app/models/urls.model';
import { Observable } from 'rxjs/Rx';
import { RestService } from "../../shared/services/rest.service";
import {  IHttpwarehouseRequirements,
          IHttpWorckshops,
          ICreateMovingFromWarehouse,
          IHttpMovingFromWarehouse,
          IHttpWarehouseRequirementWares,
          IChangeWare,
          IParamsRestWares,
          IHttpWaresRests,
          IGetActiveMovingFromWarehouseParams,
         } from '../models/warehouse';

@Injectable({
  providedIn: 'root'
})
export class ApiWarehouseService {

  constructor(private rest: RestService) {}

  getWarehouseRequirements(): Observable<IHttpwarehouseRequirements> {
    return this.rest.get(UrlModels.movingToWorkshopwarehouseRequirements);
  }

  getWorkshops(guid: string): Observable<IHttpWorckshops> {
    return this.rest.get(UrlModels.movingToWorkshopsWorkshops, {guid: guid});
  }

  getWareFeedstock(code: string) {
    return this.rest.get(UrlModels.movingToWorkshopWareFeedstock + `/${code}`,  )
  }

  createMovingFromWarehouse(createMovingFromWarehouse: ICreateMovingFromWarehouse): Observable<IHttpMovingFromWarehouse> {
    return this.rest.post(UrlModels.movingToWorkshopMovingFromStorage, createMovingFromWarehouse);
  }

  changeWare(changeWare: IChangeWare): Observable<IHttpWarehouseRequirementWares> {
    return this.rest.post(UrlModels.movingToWorkshopChangeWare, changeWare);
  }

  getMovingFromWarehouseWares(guid: string): Observable<IHttpWarehouseRequirementWares> {
    return this.rest.get(UrlModels.movingToWorkshopWares, {guid: guid});
  }

  postWareRest(paramsLeftoversWares: IParamsRestWares): Observable<IHttpWaresRests> {
    return this.rest.post(UrlModels.sutWares, paramsLeftoversWares);
  }

  completeMovingFromWarehouse(guid: string, statusCode: string) {
    return this.rest.put(UrlModels.movingToWorkshopMovingFromStorage + '/' + guid, {status: statusCode});
  }

  getActiveMovingFromWarehouse(
    getActiveMovingFromWarehouseParams: IGetActiveMovingFromWarehouseParams):  Observable<IHttpMovingFromWarehouse> {
    return this.rest.get(UrlModels.movingToWorkshopMovingFromStorage, getActiveMovingFromWarehouseParams)
  }

}
