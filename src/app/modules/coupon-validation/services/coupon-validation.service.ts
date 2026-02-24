import { Injectable } from '@angular/core';
import { LoginService } from '../../shared/services/login.service';
import { RestService } from '../../shared/services/rest.service';
import { Observable } from 'rxjs/Observable';
import { UrlModels } from '../../../models/urls.model';
import { Shop } from '../../shared/classes/shop';

@Injectable()
export class CouponValidationService {

  private _shop: Shop;

  constructor(
    private _loginService: LoginService,
    private _restService: RestService,
  ) { }

  get user_id(): string {
    return this._restService.auth.id;
  }

  get shop(): Shop {
    return this._shop;
  }

  set shop(shop) {
    this._shop = new Shop(shop);
  }

  getShopSettings(): Observable<Object> {
    return this._loginService.getShopSettings();
  }

  confirmRequest(number: string): Observable<Object> {
    return this._restService.post(UrlModels.discountCouponRequest, {
      number: number,
    });
  }

  confirmResult(number: string, confirmation_code: string | null): Observable<Object> {
    const params: Object = {
      number: number,
      user_id: this.user_id,
      shop_id: this.shop.id,
      confirmation_code: confirmation_code,
    };
    if (!confirmation_code) {
      params['alt_confirm'] = true;
    }
    return this._restService.post(UrlModels.discountCouponResult, params);
  }

}
