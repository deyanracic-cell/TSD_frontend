import { Injectable } from '@angular/core';
import { RestService } from "../../shared/services/rest.service";
import { UrlModels } from "../../../models/urls.model";
import { Observable } from "rxjs";
import { IHttpListInternalOrder } from "../models/production/list-production";
import { IHttpActiveMoveProduction, IHttpMoveProduction } from "../models/production/move-production";
import { IHttpPrinter } from "../../print-price-tag/models/printer";
import { IResponse } from "../models/response";
import { IPrintingInfoProduction } from "../models/printing-info";

@Injectable({
  providedIn: 'root'
})
export class ApiProductionService {

  constructor(private rest: RestService) {
  }

  GetListInternalOrder(waresCode: string, userId: string): Observable<IHttpListInternalOrder> {
    return this.rest.get(UrlModels.internalOrder(), { warescode: waresCode, userid: userId })
  }

  CompleteInternalOrder(guid: string): Observable<any> {
    return this.rest.put(UrlModels.internalOrder(guid))
  }

  GetInternalMoveProductionActive(userId: string): Observable<IHttpActiveMoveProduction> {
    return this.rest.get(UrlModels.internalMoveProduction, { userid: userId })
  }

  CreateInternalMoveProduction(data: { userid: string, type: string, guid: string }): Observable<IHttpActiveMoveProduction> {
    return this.rest.post(UrlModels.internalMoveProduction, { ...data })
  }

  GetInternalMoveProductionWares(guid: string): Observable<IHttpMoveProduction> {
    return this.rest.get(UrlModels.internalMoveProductionWares, { guid })
  }

  DelInternalMoveProduction(ware: { type: string, guid: string, waresBarcode: string }): Observable<IHttpActiveMoveProduction> {
    return this.rest.delete(UrlModels.internalMoveProductionRows, { ...ware })
  }

  AddWaresFact(ware: {
    userid: string,
    type: 'INTERNALMOVEPRODUCTION',
    guid: string,
    flowMode: boolean,
    waresBarcode: string,
    quantity: string,
    unit: string
  }): Observable<IHttpMoveProduction> {
    return this.rest.post(UrlModels.internalMoveProductionRows, ware)
  }

  CompleteMoveProduction(guid: string, status: 'DONE' | 'CLOSE'): Observable<IResponse> {
    return this.rest.put(UrlModels.internalMoveProductionComplete(guid), { status })
  }

  Print(printingInfo: IPrintingInfoProduction): Observable<IResponse> {
    return this.rest.post(UrlModels.internalMoveProductionPrint, { ...printingInfo })
  }
}
