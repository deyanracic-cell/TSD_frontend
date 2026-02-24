import { Injectable } from '@angular/core';
import { RestService } from "../../shared/services/rest.service";
import { UrlModels } from "../../../models/urls.model";
import { Observable } from "rxjs";
import { IHttpInternalMoveWare } from "../models/ware/internal-move-ware";
import { SiteInfoService } from "../../shared/services/site-info.service";
import { IHttpShops } from "../models/ware/shops";
import { map } from "rxjs/operators";
import { hmsResponseHandler } from "../../../helpers/hmsHandler";
import { IHttpMoveWares, IHttpMoveWaresPallet, IMoveAll, IPutRowOnPallet, DelWare } from "../models/ware/move-wares";
import { IPrintingInfoWare } from "../models/printing-info";
import { IResponse } from "../models/response";

@Injectable({
  providedIn: 'root'
})
export class ApiWareService {

  constructor(private rest: RestService,
              private siteInfoService: SiteInfoService) {
  }

  GetActiveInternalMoveWares(userId: string): Observable<IHttpInternalMoveWare> {
    return this.rest.get(UrlModels.internalMoveWares, {userid: userId})
      .pipe(
        map(hmsResponseHandler)
      )
  }

  GetPallet(barcode: string): Observable<IHttpMoveWaresPallet> {
    return this.rest.get(UrlModels.apiPallet.replace(':controller', 'barcode/' + barcode))
      .pipe(
        map(hmsResponseHandler)
      )
  }

  PalletInfo(barcode: string): Observable<any> {
    return this.siteInfoService.viewPalletsInARow(barcode)
      .pipe(
        map(hmsResponseHandler)
      )
  }

  GetShops(): Observable<IHttpShops> {
    return this.rest.get(UrlModels.apiGetShopsList)
      .pipe(
        map(hmsResponseHandler)
      )
  }

  CreateDocument(data: {shopid: string, userid: string}): Observable<any> {
    return this.rest.post(UrlModels.internalMoveWares, data)
      .pipe(
        map(hmsResponseHandler)
      )
  }

  GetRowsOnMovingPallet(documentId: string): Observable<IHttpMoveWares> {
    return this.rest.get(UrlModels.internalMoveWaresGetRows(documentId))
      .pipe(
        map(hmsResponseHandler)
      )
  }

  PutRowOnMovingPallet(data: IPutRowOnPallet): Observable<IHttpMoveWares> {
    return this.rest.post(UrlModels.internalMoveWaresPutRow, data)
      .pipe(
        map(hmsResponseHandler)
      )
  }

  ChangeStatusDocument(documentGuid: string, status: 'DONE' | 'CLOSE'): Observable<any> {
    return this.rest.put(UrlModels.internalMoveWaresDocumentStatus(documentGuid), { status })
      .pipe(
        map(hmsResponseHandler)
      )
  }

  ChangePallet(documentGuid: string, pallet: string): Observable<any> {
    return this.rest.put(UrlModels.internalMoveWaresChangePallet(documentGuid), { pallet })
      .pipe(
        map(hmsResponseHandler)
      )
  }

  Print(printingInfo: IPrintingInfoWare): Observable<IResponse> {
    return this.rest.post(UrlModels.internalMoveWaresPrint, { ...printingInfo })
  }

  MoveAll(moveAllItem: IMoveAll): Observable<IResponse> {
    return this.rest.post(UrlModels.internalMoveWaresAll, {...moveAllItem})
  }

  DeleteWares(deleteWare: DelWare): Observable<IHttpMoveWares> {
    return this.rest.delete(UrlModels.internalMoveWaresPutRow, {...deleteWare})
  }
}
