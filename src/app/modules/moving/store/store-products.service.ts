import { Injectable } from '@angular/core';
import { IInternalOrder } from "../models/production/list-production";
import { IUser } from "../../print-price-tag/models/user";
import { RestService } from "../../shared/services/rest.service";
import { IMoveProduction, IMoveProductionWares, IWare } from "../models/production/move-production";

@Injectable({
  providedIn: 'root'
})
export class StoreProductsService {

  internalOrderList: IInternalOrder[] = [];
  scanMode: 'flow' | 'nonFlow' = 'nonFlow';
  internalMoveProduction: IMoveProduction;
  internalMoveProductionWares: IMoveProductionWares;

  private readonly user: IUser = this.rest.auth;
  completeMode: 'packingList' | 'complete' | 'cancel';

  constructor(private rest: RestService) {
  }

  sortWaresAccomplishScannedWare(ware: IWare) {
    this.internalMoveProductionWares.wares.sort((x, y) => x.code === ware.code ? -1 : y.code === ware.code ? 1 : 0)
  }

}
