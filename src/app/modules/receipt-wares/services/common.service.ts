import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { IHttpWares } from 'app/modules/moving-warehouse-workshop/models/wares';
import { StoreReceiptService } from '../store/store-receipt.service';
import {SystemMessageService} from "../../shared/services/system-message.service";


@Injectable({
  providedIn: 'root'
})
export class CommonReceiptService {

  constructor(
    private router: Router,
    public store: StoreReceiptService,
    private sms: SystemMessageService,
  ) {}

  redirect(path: string, route) {
    this.router.navigate([path], { relativeTo: route.parent });
  }

  redirectIfNoValue(value, path, route) {
    if (!value) {
      this.router.navigate([path], { relativeTo: route.parent });
    }
  }

  isReturnGeneralError(res) {
    if (res.error) {
      throw new Error(res.mes);
    }
    return true
  }

  checkAgregated(attrAgregate: boolean) {
    if (attrAgregate) {
      this.sms.systemSuccessMessage = "Товар  можно принимать  по марке  на упаковке"
    }
  }

  isWareSelected(fact, plan) {
    if (fact) {
      if (fact >= plan) {
        return 'bg-success'
      } else {
        return 'bg-warning'
      }
    } else {
      return 'bg-dark'
    }
  }

  isWareExist(res: IHttpWares): boolean {
    let waresOfConfirmationOrder = false
    this.store.waresOfConfirmationOrder.map((confirmationOrder) => {
      if (!waresOfConfirmationOrder) {
        waresOfConfirmationOrder = confirmationOrder.wares.some((ware) => {
          return ware.ware === res.data.code
        })
      }
    })

    if (!waresOfConfirmationOrder) {
      throw new Error('Товара нет в ПЗ');
    }
    return true
  }

}
