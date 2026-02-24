import { Component, OnInit, ViewChild } from '@angular/core';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { LoginComponent } from '../login/login.component';

@Component({
  selector: 'app-proxy',
  templateUrl: './proxy.component.html',
})
export class ProxyComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  @ViewChild(LoginComponent)
  login: LoginComponent;
  availibleProxy: Array<Object> = [];
  selected: any;
  _errorMsg: string;
  service1c: string;
  serviceApi: string;
  curService1c: string;
  curServiceApi: string;
  private _redirectUrl: string;
  private markets = [
    [1, 21], 23, 24, 26, 29, 31,
  ];

  constructor() {  }

  ngOnInit() {
    this.login.deleteAllCookies();
    this._errorMsg = '';
    this._redirectUrl = 'menu';
    this.service1c = '';
    this.serviceApi = '';
    this.curService1c = '';
    this.curServiceApi = '';
    this.getAvailible();
    this.getCurrent();
  }

  getAvailible(): void {
    this.availibleProxy.push({value: '', desc: 'Прокси по умолчанию'});
    this.availibleProxy.push({value: 'custom', desc: 'Указать свои прокси'})
    for (const market of this.markets) {
      if (market instanceof Array) {
        for (let i = market[0]; i <= market[1]; i++) {
          this.availibleProxy.push({value: 's' + i, desc: 'Самбери-' + i});
        }
      } else {
        this.availibleProxy.push({value: 's' + market, desc: 'Самбери-' + market});
      }
    }
  }

  getCurrent(): void {
    try {
      const service1c = document.cookie.match(/hms_service1c=([\w/:\-.]+);?/);
      const serviceApi = document.cookie.match(/hms_serviceApi=([\w/:\-.]+);?/);
      if (service1c && service1c[1]) {
        this.curService1c = service1c[1];
      } else {
        this.curService1c = '';
      }
      if (serviceApi && serviceApi[1]) {
        this.curServiceApi = serviceApi[1];
      } else {
        this.curServiceApi = '';
      }
      this.login.getShopSettings();
    } catch (e) {
      console.warn(e);
    }
  }

  setProxy(): void {
    const date = new Date(new Date().getTime() + 24 * 60 * 60 * 1000);
    if (/^s(\d{1,2})$/.test(this.selected)) {
      document.cookie = 'hms_service1c=http://' + this.selected + '-hms.samberi.com/hms/hs/; expires=' + date.toUTCString();
      document.cookie = 'hms_serviceApi=http://' + this.selected + '-hms-mobile.samberi.com; expires=' + date.toUTCString();
      this.getCurrent();
    } else {
      this.login.deleteAllCookies();
    }
  }

  setCustomProxy(): void {
    const date = new Date(new Date().getTime() + 24 * 60 * 60 * 1000);
    document.cookie = 'hms_serviceApi=' + this.serviceApi + '; expires=' + date.toUTCString();
    document.cookie = 'hms_service1c=' + this.service1c + '; expires=' + date.toUTCString();
    this.getCurrent();
  }

}
