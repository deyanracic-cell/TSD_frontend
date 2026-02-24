import { Injectable } from '@angular/core';
import { UrlModels } from '../../../models/urls.model';
import { RestService } from './rest.service';
import { Observable } from 'rxjs';
import { Shop } from '../classes/shop'
import { hmsResponseHandler } from '../../../helpers/hmsHandler';
import { map, switchMap } from 'rxjs/operators';

@Injectable()
export class LoginService {

  private _shop: Object;
  get shop(): Object { return this._shop; }
  set shop(value: Object) { this._shop = value; }

  __shop: Shop
  setShop(shop: Object) {
    this.__shop = new Shop(shop)
  }

  constructor(
    private restService: RestService
  ) {}

  public getShopName(): Observable<any> {
    return this.restService.get(UrlModels.apiShopName);
  }

  public getShopSettings(): Observable<any> {
    // let options = new RequestOptions({headers: head});
    // let options = new RequestOptions({headers: head});
    // return this.restService.get(UrlModels.apiShopSettings, options);
    return this.restService.get(UrlModels.apiShopSettings);
  }

  /**
   * Метод возвращает запрос на аутентификацию.
   * @param {string} barcode штрихкод пользователя из 1С
   */
  public getAuth(barcode: string): Observable<any> {
    return this.restService.get(UrlModels.login.replace(':qrcode', barcode));
  }

  public getApiAuth(params: {barcode: string, session?: boolean, uid?: string}): Observable<Object> {
    return this.restService.post(UrlModels.apiHmsAuthUser, {
      barcode: this.restService.auth['barcode'],
      session: true,
      ...params,
    }).pipe(map(hmsResponseHandler));
  }

  public getAuthPermissions(userid: number): Observable<Object> {
    return this.restService.get(UrlModels.service1c + '/user/' + userid.toString() + '/permissions')
      .pipe(map(hmsResponseHandler));
  }

  public getApiAuthWithPermissions(params: {barcode: string, session?: boolean, uid?: string}): Observable<Object> {
    return this.getApiAuth(params).pipe(
      switchMap(
        ans => this.getAuthPermissions(ans['result']['id'])
          .pipe(
            map(perm => {
              if (ans['result'])
                ans['result']['permissions'] = perm['permissions'] || {};
              return ans;
            })
          )
      ),
    );
  }

  public startSession(proxy: string): Observable<Object> {
    return this.restService.post(UrlModels.apiHmsAuthStartSession, {
      user_id: this.restService.auth['id'],
      proxy: proxy,
    }).pipe(map(hmsResponseHandler));
  }

  public endSession(code: string = null): Observable<Object> {
    return this.restService.post(UrlModels.apiHmsAuthEndSession, {
      user_id: this.restService.auth['id'],
      code: code,
    }).pipe(map(hmsResponseHandler));
  }

  setHMSAuth(auth): void {
    this.restService.auth = auth;
  }
  getHMSAuth() {
    return this.restService.auth;
  }
}
