import { Injectable } from "@angular/core";
import { Observable } from "rxjs/Observable";
import { RestService } from "../../shared/services/rest.service";
import { UrlModels } from "../../../models/urls.model";
import {
  IShopList,
  IProductPlanList,
  IContainerList,
  IReleaseReflection,
  IReleaseReflectionList,
  IProduct,
  IWeigth, IErpResponce, IErpRequest
} from "../interfaces/workshop-accounting-api.interface";
import {map} from "rxjs/operators";
import {hmsResponseHandler} from "../../../helpers/hmsHandler";

@Injectable()
export class WorkshopAccountingApiService {
  private userid = "";

  constructor(private rest: RestService) {
    this.userid = this.rest.auth.id;
  }

  /// получение списка тары
  getContainerList(idWares: string): Observable<IContainerList> {
    return this.rest.get(UrlModels.ContainersList + idWares).pipe(map(hmsResponseHandler));
  }
  /// получение списка цехов
  getShopList(): Observable<IShopList> {
    return this.rest.get(UrlModels.ShopAccountingWorkShops).pipe(map(hmsResponseHandler));
  }

  // Получение списка документов "Плана производства".
  getProductPlanList(): Observable<IProductPlanList> {
    return this.rest.get(UrlModels.ShopAccountingProductPlans).pipe(map(hmsResponseHandler));
  }

  // Данные документа 'План производства'
  getProductPlan(id: string): Observable<IProduct> {
    return this.rest.get(UrlModels.ShopAccountingProductPlanDetail + id)
      .pipe(map(hmsResponseHandler));
  }

  postReleaseReflection(item): Observable<IReleaseReflectionList> {
    return this.rest.post(UrlModels.ReleaseReflections, item).pipe(map(hmsResponseHandler));
  }

  deleteReleaseReflection(item: string): Observable<IReleaseReflectionList> {
    return this.rest.delete(UrlModels.ReleaseReflections + item).pipe(map(hmsResponseHandler));
  }

  getWeigth(): Observable<IWeigth> {
    return this.rest.get(UrlModels.WeigthShopAccounting.replace("{idpad}", this.rest.deviceId.UID)).pipe(map(hmsResponseHandler));
  }


  getReleaseReflection(prodPlan: string, ware: string, date: string): Observable<IReleaseReflectionList> {
    return this.rest.get(UrlModels.ReleaseReflections, {
      productionPlan: prodPlan,
      waresid: ware,
      period: date,
    }).pipe(map(hmsResponseHandler))
  }

  getErpRemaining(erpRequest: IErpRequest): Observable<IErpResponce[]> {
    return this.rest.get(UrlModels.GetRemainingFromErp, erpRequest)
  }
}
