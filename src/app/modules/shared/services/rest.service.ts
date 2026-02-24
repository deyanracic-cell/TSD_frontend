import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders, HttpParams } from '@angular/common/http';
import { HashStorageService } from './hash-storage.service';
import { Observable, throwError, from } from 'rxjs';
import { catchError, map, retry } from 'rxjs/operators';
import { Hash } from '../../../common/hash.enum';
import { HashInterface, Presets } from '../../../common/presets';
import { Md5 } from 'ts-md5';
import { ActivatedRoute, Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import {SystemMessageService} from "./system-message.service";
import {RequestBlockScreenService} from "./request-block-screen.service";
import {DeviceInfoInterface} from "../interfaces/ware.interface";

@Injectable()
export class RestService {
  public deviceId: DeviceInfoInterface = this.getDeviceIdSafe();
  private headers: HttpHeaders = new HttpHeaders({
    'Accept': 'application/json, text/plain, */*',
    'Content-Type': 'application/json;charset=utf-8',
    'Device-ID': this.deviceId.UID,
  });

  // private _auth: any = {};
  private _userInfoFrom1c: any = null;
  private authKey = '_userInfoFrom1c';
  private expireTime = 24 * 60 * 60 * 1000;

  // TODO: remove this
  isRequestDone: boolean;
  _1c = 'service1c';

  constructor(
    private http: HttpClient,
    private hashStrgService: HashStorageService,
    private router: Router,
    private route: ActivatedRoute,
    private cookieService: CookieService,
    private sms: SystemMessageService,
    private rbs: RequestBlockScreenService
  ) {
    this.checkLocalStorage();
  }

  private getDeviceIdSafe(): DeviceInfoInterface | null {
    const DEFAULT_UID = '00000000-0000-0000-0000-000000000000';
    try {
      const rawValue = window['Android'].getDeviceModel();
      if (!rawValue || typeof rawValue !== 'string') {
        return { model: "", brand: "", UID: "" };
      }
      const parsed = JSON.parse(rawValue);
      const model = typeof parsed.model === 'string' ? parsed.model : 'UNKNOWN';
      const brand = typeof parsed.brand === 'string' ? parsed.brand : 'UNKNOWN';
      const UID = (typeof parsed.UID === 'string') ? parsed.UID : DEFAULT_UID;
      return { model, brand, UID };
    } catch (e) {
      return { model: "", brand: "", UID: "" };
    }
  }

  get auth() {
    try {
      return this._userInfoFrom1c || JSON.parse(this.cookieService.get(this.authKey)) || {};
    } catch (e) {
      return {};
    }
  }

  set auth(value: any) {
    this.cookieService.set(this.authKey, JSON.stringify(value), new Date().getTime() + this.expireTime, '/');
    this._userInfoFrom1c = value;
    // const auth = {...value, expire: new Date().getTime() + this.expireTime};
    // localStorage.setItem(this.authKey, JSON.stringify(auth));
  }

  setAuthMerch(value: string): void {
    const auth = {...this.auth, merchAuth: value};
    this.cookieService.set(this.authKey, JSON.stringify(auth), new Date().getTime() + this.expireTime, '/');
    this._userInfoFrom1c = auth;
  }

  public clearAuth() {
    // localStorage.removeItem(this.authKey);
    this.cookieService.delete(this.authKey, '/');
    this._userInfoFrom1c = null;
  }

  private checkLocalStorage(): void {
    Object.keys(localStorage).forEach(key => {
      const parseObj: Object = JSON.parse(localStorage[key]);
      if (parseObj && !this.dateIsRight(parseObj)) {
        localStorage.removeItem(key);
      }
    });
  }

  private dateIsRight(obj: Object): boolean {
    return obj['expire'] && obj['expire'] > new Date().getTime();
  }

  private setHashRequest(hashSettings: HashInterface, key: string, data: any): void {
    if (hashSettings.useHash === Hash.storageService) {
      this.hashStrgService.pushDataInStorage(key, data);
    } else if (hashSettings.useHash === Hash.localStorage) {
      const expire = new Date(new Date().getTime() + hashSettings.lifetime * 60 * 60 * 1000);
      localStorage.setItem(key, JSON.stringify({
        data: data,
        expire: expire.getTime()
      }));
    }
  }

  private getHashRequest(hashSettings: HashInterface, key): any {
    if (hashSettings.useHash === Hash.storageService) {
      return this.hashStrgService.getDataFromStorage(key);
    } else if (hashSettings.useHash === Hash.localStorage) {
      this.checkLocalStorage();
      const obj = JSON.parse(localStorage.getItem(key));
      return obj && obj['data'] || null;
    }
    return null;
  }

  private getKey(object: any): string {
    return Md5.hashStr(JSON.stringify(object)).toString();
  }

  post(
    url: string,
    params: any = {},
    hashSettings: HashInterface = Presets.defaultSettings,
    settings: Object = {},
    retry = 0,
    ignore504 = false
  ): Observable<any> {
    return this.makeRequest('post', url, ...Array.from(arguments).slice(1));
  }

  get(
    url: string,
    params: any = {},
    hashSettings: HashInterface = Presets.defaultSettings,
    settings: Object = {},
    retry = 0,
    ignore504 = false
  ): Observable<any> {
    return this.makeRequest('get', url, ...Array.from(arguments).slice(1));
  }

  put(
    url: string,
    params: any = {},
    hashSettings: HashInterface = Presets.defaultSettings,
    settings: Object = {},
    retry = 0,
    ignore504 = false
  ): Observable<any> {
    return this.makeRequest('put', url, ...Array.from(arguments).slice(1));
  }

  patch(
    url: string,
    params: any = {},
    hashSettings: HashInterface = Presets.defaultSettings,
    settings: Object = {},
    retry = 0,
    ignore504 = false
  ): Observable<any> {
    return this.makeRequest('patch', url, ...Array.from(arguments).slice(1));
  }

  delete(
    url: string,
    params: any = {},
    hashSettings: HashInterface = Presets.defaultSettings,
    settings: Object = {},
    retry = 0,
    ignore504 = false
  ): Observable<any> {
    return this.makeRequest('delete', url, ...Array.from(arguments).slice(1));
  }

  makeRequest(
    method: string,
    url: string,
    params: any = {},
    hashSettings: HashInterface = Presets.defaultSettings,
    settings: Object = {},
    repeat = 0,
    ignore504 = false
  ): Observable<any> {
    const hashRequest = this.getHashRequest(hashSettings, this.getKey({url: url, params: params, method: method}));
    if (hashRequest) {
      return from([hashRequest]);
    }
    const options = {
      headers: this.headers,
      params: new HttpParams()
    };
    Object.keys(params).forEach(item => {
      if (item === 'controller') {
        url = url.replace(':' + item, params[item]);
      }
    });
    if (method === 'get') {
      Object.keys(params).forEach(item => {
        options['params'] = options['params'].set(item, params[item]);
      });
    } else {
      options['body'] = params === {} ? null : JSON.stringify(params, null, 4);
    }
    Object.assign(options, settings);
    // const request: Function = method instanceof Function ? method : this.http[method];
    const self = this;
    self['hash'] = hashSettings;
    self['url'] = url;
    self['params'] = params;
    self['method'] = method;
    if (url === "service1c/weight") {
      ignore504 = true
    }
    // const request: HttpRequest<any> = new HttpRequest();
    return this.http.request(method, url, options).pipe(
      retry(repeat),
      catchError(e => this.handleError(e, ignore504, url)),
      map(this.mapper, self)
    );
  }

  private handleError(error: HttpErrorResponse, ignore504 = false, url?: string): Observable<never> {
    console.warn(error);
    if (!ignore504 && error.status === 504) {
      this.router.navigate(['504'], {relativeTo: this.route.root, queryParams: {error: error.message}});
    }
    if (url === "service1c/weight") {
      this.sms.systemErrorMessage = "Не удалось подключиться к весам. Обратитесь к АБД"
      this.rbs.finalScreen();
      return throwError("Не удалось подключиться к весам. Обратитесь к АБД");
    } else {
      return throwError(error.error.message || error.message);
    }
  }

  private mapper(response) {
    if (response && !response['error']) {
      this.setHashRequest(this['hash'], this.getKey({url: this['url'], params: this['params'], method: this['method']}), response);
    }
    return response || {};
  }
}
