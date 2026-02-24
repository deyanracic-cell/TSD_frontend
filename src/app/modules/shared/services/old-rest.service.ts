import { Injectable } from '@angular/core';
import { RequestOptions, Response, URLSearchParams, Headers, Http } from '@angular/http';
import 'rxjs/add/operator/map';
import { Observable } from 'rxjs/Observable';
import { HashStorageService } from './hash-storage.service';
import { Hash } from '../../../common/hash.enum';
import { Presets } from '../../../common/presets';

@Injectable()
export class OldRestService {

  private _auth: any = {};
  private _headers = new Headers({'Accept': 'application/json' });
  private _options = new RequestOptions({headers: this._headers});
  public isRequestDone: boolean;

  public _1c = 'service1c';

  constructor (
    private _http: Http,
    private hashStrgService: HashStorageService
  ) {
    this._auth = {};
    this.checkLocalStorage();
  }

  private checkLocalStorage(): void {
    for (const item of Object.keys(localStorage)) {
      const parseObj: Object = JSON.parse(localStorage[item]);
      if (!this.dateIsRight(parseObj)) {
        this.removeFromLocalStorage(item);
      }
    }
  }

  get auth(): any {
    if (Object.keys(this._auth).length === 0) {
      try {
        const userid = document.cookie.match(/userid=(\d+);?/)[1];
        this._auth.id = userid;
      } catch (e) {
        console.warn('Данных авторизации нет в cookie: ');
        console.warn(e);
      }
    }

    return this._auth;
  }

  set auth(value: any) {
    try {
      const date = new Date(new Date().getTime() + 24 * 60 * 60 * 1000);
      document.cookie = 'userid=' + value.id + '; expires=' + date.toUTCString();
      this._auth = value;
    } catch (e) {
      console.error(e);
    }
  }

  public get(url: string, params: Object = {}, settings = Presets.defaultSettings): any {
    let obs: Observable<Object> = null;

    if (settings.useHash === Hash.localStorage) {
      obs = this.getDataFromHash(url, params, settings);
    } else if (settings.useHash === Hash.storageService) {
      obs = this.getDataFromHashService(this.hashCode(url, params));
    }

    if (obs !== null) {
      return obs;
    }

    if (params['__proto__'].constructor === RequestOptions) {
      return this.GET(url, params);
    } else {
      return this.newGET(url, params, settings);
    }
  }

  private getDataFromHashService(hash: string): Observable<Object> {
    const hashObject = this.hashStrgService.getDataFromStorage(hash);

    if (hashObject === null) {
      return null;
    }

    return new Observable<Object>(observer => {
      observer.next(hashObject);
    });
  }

  private getDataFromHash(url: string, params: Object, settings: Object): Observable<Object> {
    const hashObject: string = localStorage.getItem(this.hashCode(url, params));

    if (hashObject) {
      const parsingObj = JSON.parse(hashObject);

      if (this.dateIsRight(parsingObj, settings['lifetime']) === false) {
        this.removeFromLocalStorage(this.hashCode(url, params));
        return null;
      }

      return new Observable<Object>(observer => {
        observer.next(parsingObj);
      });
    }

    return null;
  }

  private dateIsRight(obj: Object, lifetime: number = obj['lifetime']): boolean {
    const createDateFromLocalStrg = obj['localStorageDate'];

    if (createDateFromLocalStrg === undefined) {
      return false;
    } else {
      const createDate = new Date(createDateFromLocalStrg).getTime();
      const currentDate = new Date().getTime();

      if ((currentDate - createDate) / 1000 / 60 / 60 > lifetime) {
        return false;
      }
    }

    return true;
  }

  private removeFromLocalStorage(hash: string): void {
    localStorage.removeItem(hash);
  }

  private saveInLocalStorage(args, obj: Object): void {
    const hashCode = this.hashCode(args['url'], args['params']);
    obj['localStorageDate'] = new Date();
    obj['lifetime'] = args['lifetime'];

    localStorage.setItem(hashCode, JSON.stringify(obj));
  }

  hashCode(url: string, params: Object): string {
    let hashStr = url;

    for (const item of Object.keys(params)) {
      hashStr += params[item].toString();
    }

    return hashStr;
  }

  public post(url: string, params: any = {}, body: any = {}) {
    if (params.__proto__.constructor === RequestOptions) {
      return this.POST(url, params, body);
    } else {
      return this.newPOST(url, params);
    }
  }

  private newGET(url: string, params: any = {}, settings): any {
    const options: RequestOptions = new RequestOptions();

    // if (url.indexOf(UrlModels.cua) === 0) {
    //   options.headers = new Headers({
    //     'Accept': 'application/json, text/plain, */*',
    //     'Content-Type': 'application/json;charset=utf-8',
    //     'Authorization': 'Basic Q1VBOkNVQUNVQQ=='
    //   });
    //   url = url.replace(UrlModels.cua, 'http://rn-cua.samberi.com/CUAHTTP/hs/service1c');
    // } else {
    options.headers = new Headers({
      'Accept': 'application/json, text/plain, */*',
      'Content-Type': 'application/json;charset=utf-8'
    });
    // }

    options.search = new URLSearchParams();

    for (const item in params) {
      if (item === 'controller') {
        url = url.replace(':' + item, params[item]);
      } else {
        options.search.append(item, params[item]);
      }
    }

    if (settings.useHash === Hash.localStorage) {
      const self = this;
      const args = {url: url, params: params, lifetime: settings.lifetime};
      self['args'] = args;
      self['hash'] = 'localStorage';

      return this._http.get(url, options).map(this.mapper, self);
    } else if (settings.useHash === Hash.storageService) {
      const self = this;
      const args = {hash: this.hashCode(url, params)};
      self['args'] = args;
      self['hash'] = 'serviceStorage';

      return this._http.get(url, options).map(this.mapper, self);
    } else {
      return this._http.get(url, options).map(this.mapper);
    }
  }

  private mapper(res: Response): any {
    const body: any = res.json();

    if (body['error'] === false || body['errMsg'] === null) {
      if (this['hash'] === 'localStorage') {
        // this.saveInLocalStorage(this['args']['url'], this['args']['params'], body);
        this.saveInLocalStorage(this['args'], body);
      } else if (this['hash'] === 'serviceStorage') {
        this.saveInServiceStorage(this['args']['hash'], body);
      }
    }

    return body || {};
  }

  private saveInServiceStorage(hash: string, data: Object): void {
    this.hashStrgService.pushDataInStorage(hash, data);
  }

  private newPOST(url: string, params: any = {}): any {
    const options: RequestOptions = new RequestOptions();

    options.headers = new Headers({
      'Accept': 'application/json, text/plain, */*',
      'Content-Type': 'application/json;charset=utf-8'
    });

    for (const item in params) {
      if (item === 'controller') {
        url = url.replace(':' + item, params[item]);
      }
    }

    return this._http.post(url, params, options).map(this.mapper);
  }

  // метод GET для запроса на внешний ресурс
  private GET(url: string, options: any = {}): any {
    return this._http
      .get(url, this.getRequestOptions(options))
      .map(res => res.json());
  }

  // метод POST для запроса на внешний ресурс
  private POST(url: string, options: any = {}, body: any = {}): any {
    if (body === {}) {
      return null;
    } else {
      const json: string = JSON.stringify(body);

      return this._http.post(url, json, this.getRequestOptions(options)).map(res => res.json());
    }
  }

  /**
   * Method for request with put method.
   * @param url url where we want to put
   * @param params list of request parameters
   */
  put (url: string, params = {}): Observable<Object> {
    const options: RequestOptions = new RequestOptions();

    options.headers = new Headers({
      'Accept': 'application/json, text/plain, */*',
      'Content-Type': 'application/json;charset=utf-8'
    });

    options.search = new URLSearchParams();

    for (const item in params) {
      if (params.hasOwnProperty(item)) {
        // if (item === 'documentNumber') {
        //   url = url + '/' + item;
        // } else {
        if (item === 'controller') {
          url = url.replace(':' + item, params[item]);
        } else {
          options.search.append(item, params[item]);
        }
        // }
      }
    }

    // return this._http.put(url, options);
    return this._http.put(url, params).map(res => res.json());
  }

  /**
   * Method for request with delete method.
   * @param url url of server
   * @param params object of params
   */
  delete(url: string, params = {}): Observable<Object> {
    const options: RequestOptions = new RequestOptions();

    options.headers = new Headers({
      'Accept': 'application/json, text/plain, */*',
      'Content-Type': 'application/json;charset=utf-8'
    });

    options.search = new URLSearchParams();

    options.body = params;

    return this._http.delete(url, options).map(res => res.json());
  }

  // метод возвращает сформированную шапку для HTTP запроса
  // и для GET и для POST
  private getRequestOptions(options: any = {}): RequestOptions {
    let requestOptions: RequestOptions;

    if (!options) {
      requestOptions = this._options;
    } else {
      if (!options.headers) {
        options.headers = this._headers;
      }
      requestOptions = new RequestOptions(options);
    }

    return requestOptions;
  }
}
