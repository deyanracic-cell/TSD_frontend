import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { IHttpWares } from 'app/modules/moving-warehouse-workshop/models/wares';
import * as _ from 'lodash';
import { WaresPalletrRaws } from '../models/receipt';
import { StoreReceiptService } from '../store/store-receipt.service';


@Injectable({
  providedIn: 'root'
})
export class CalculatorReceiptService {

  constructor(
    public store: StoreReceiptService,

  ) {}

  maxSelectDate(wareRaws: WaresPalletrRaws[]) {
    const dateArray = wareRaws.map((wareRaw: WaresPalletrRaws) => {
      return new Date(wareRaw.dateOfProduction)
    })
    if (wareRaws.length) {
      return new Date(_.max(dateArray))
    }
    return null
  }


}
