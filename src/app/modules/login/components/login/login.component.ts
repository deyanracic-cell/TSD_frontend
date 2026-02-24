import { Component, OnInit, HostListener, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { RestService } from '../../../shared/services/rest.service';
import { LoginService } from '../../../shared/services/login.service';

import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { GetTwoFAService } from '../../../shared/services/get-two-fa.service';
import { SendTwofaMessageService } from '../../../shared/services/send-twofa-message.service';
import { SystemMessageService } from "../../../shared/services/system-message.service"
import { finalize } from 'rxjs/operators';
import { ComponentHandlers } from '../../../../helpers/handlers';
import {environment} from "../../../../../environments/environment";

@ComponentHandlers()
@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  currentApplicationVersion = environment.appVersion;
  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  private _barcode: string;
  _errorMsg: any;
  private _showInput: boolean;
  private _isScanner: boolean;
  _isDesktop: boolean;
  private _redirectUrl: string;
  public twoFAIsReq: boolean;
  public twoFAIsHere: boolean;
  public otpResp: Object;
  public otp: string;
  private isGetAuthBut: boolean;
  public textWhereMes: string;
  private handleMessage: MessageHandler;

  constructor(private _restService: RestService,
              private _router: Router,
              private route: ActivatedRoute,
              public loginService: LoginService,
              private _getTwoFaService: GetTwoFAService,
              private _sendTwoFaMesService: SendTwofaMessageService,
              public msgServ: SystemMessageService,
  ) {
    this.defineDevice();
  }

   deleteAllCookies() {
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
        const cookie = cookies[i];
        const eqPos = cookie.indexOf('=');
        const name = eqPos > -1 ? cookie.substr(0, eqPos) : cookie;
        document.cookie = name + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT';
    }
    this.getShopSettings();
  }

  getShopSettings(): void {
    this.loginService
        .getShopSettings()
        .subscribe(
          (res: any) => this.handleGetShopSettingsAnswer(res),
          (err: any) => this.getShopName()
        );
  }

  private handleGetShopSettingsAnswer(ans: Object): void {
    if (ans['error'] === false) {
      this.loginService.shop = this.initShop(ans['shop']);
      this.loginService.setShop(ans['shop'])
    } else {
      this.getShopName();
    }
  }

  private getShopName(): void {
    this.loginService
        .getShopName()
        .subscribe(
          (res: any) => {
            this.loginService.shop = this.initShop(res);
            if (res.auth === '2FA') {
              this.twoFAIsReq = true;
              this.readUrlParams();
            }
          },
          (err: any) => this.msgServ.systemErrorMessage = err
        );
  }

  private initShop(ans: Object): Object {
    const shop: Object = {
      id: ans['id'] || '',
      name: ans['name'] || ans['data'],
      olapCode: ans['olapCode'] || ''
    };

    return shop;
  }

  @HostListener('document:photoBarcodeEvent', ['$event'])
  onPhotoBarcode(event: any) {
    this.requestAuth(event.detail)
  }

  ngOnInit(): any {
    // this.twoFAIsReq = false;
    this.otp = '';
    this.textWhereMes = 'Отсканируйте персональный штрихкод';
    try {
      window['Android'].executeMethod('setActionBarTitle', '', 'Авторизация', '');
    } catch (e) {}

    this._showInput = false;
    this._isScanner = false;
    this._redirectUrl = 'menu';
    this.deleteAllCookies();
    this._restService.clearAuth();
  }

  private readUrlParams() {
     this.route
        .params
        .subscribe(
          (params: any) => this.handleUrlParams(params),
          (err: any) => this.msgServ.systemErrorMessage = err
        );
  }

  private handleUrlParams(params: Object): void {
    if (params['redirect'] !== undefined && params['redirect'] !== '') {
      this._redirectUrl = params['redirect'];
    }


    if (params['qrcode'] !== undefined && params['qrcode'] !== '') {
      this.requestAuth(params['qrcode']);
    } else {
      const loginPwsd: string = this.getUrlParam('qrcode');
      if (loginPwsd !== '') {
        this.requestAuth(loginPwsd);
      }
    }
  }

  private getUrlParam(paramName: string): string {
    const url = document.location.href.split('#')[0]
    const re: RegExp = RegExp('^.+[\?&]' + paramName + '=([^\/&]+).*$', 'ig');
    const val: string = url.replace(re, '$1');
    if (val === url) {
      return '';
    } else {
      return val;
    }
  }

  handleFind(event: any): void {
    if (event['value']) {
      this.requestAuth(event.value);
    }
  }

  private defineDevice(): void {
    if (window['Android']) {
      this._isDesktop = false
    } else {
      this._isDesktop = true
    }
  }

  private invokePhotoshoot(): void {
    try {
      window['Android'].executeMethod('scanBarcode', 'scanCallback', '', '');
    } catch (e) {}
  }

  private requestAuth(barcode: string): void {
    this._errorMsg = '';
    this.rbs.setDownloadScreen();
    this.loginService
      .getApiAuthWithPermissions({barcode: barcode})
      .pipe(finalize(() => this.rbs.finalScreen()))
      .subscribe(
        (res: any) => {
          this.handleLoginAnswer(res);
        },
        (error: any) => {
          this.handleMessage(error);
          // reject();
        },
        () => {
          this.handleResult();
        }
      );
  }

  private handleLoginAnswer(ans: Object): void {
    this.loginService.setHMSAuth(ans['result']);
  }

  /*private handleLoginAnswer(ans: any, barcode: string = null): void {
    if (ans.length > 1) {
      this.msgServ.systemErrorMessage = 'Несколько пользователей с данным паролем';
    } else if (ans.length === 0) {
      this.msgServ.systemErrorMessage = 'Пустой массив';
    } else if (ans[0].isValid === true) {
      let valUserOs = '';
      if (ans[0].UserOS) {
        const useOs = ans[0].UserOS.toLowerCase();
        // const subStr = 'delta';
        if (useOs !== '') {
          valUserOs = ans[0].UserOS.split('\\')[3];
          // if (useOs.includes(subStr)) {
          // valUserOs = ans[0].UserOS.split('\\')[1].replace('\\', '')
          // } else {
          //   valUserOs = ans[0].UserOS.split('\\')[3]
          // valUserOs = ans[0].UserOS.split('DELTA')[1].replace('\\', '')
          // }
        } else {
          valUserOs = useOs
        }
      } else {
        valUserOs = ''
      }
      this._restService.auth = {
        'fio': ans[0].UserFIO || ans[0].userFIO,
        'id': ans[0].UserId || ans[0].userId,
        'isValid': ans[0].isValid,
        'isMerch': ans[0]['isMerch'],
        'UserOS': valUserOs,
        'barcode': barcode
      };

      this._restService.isRequestDone = true;
    } else {
      this.msgServ.systemErrorMessage = 'Не найден пользователь с таким паролем';
    }

    this.rbs.finalScreen();
  }*/

  clickScanBarcode() {
    this.invokePhotoshoot();
  }

  private handleResult() {
    if (this._restService.auth.isValid === true && this.twoFAIsReq) {
      this.msgServ.clearMessages();
      this.twoFAIsHere = true;
      this.sendAuthCode();
      // this.twoFA();
      // this.redirect();
    } else if (this._restService.auth.isValid !== true) {
      this._barcode = '';
      this.msgServ.systemErrorMessage = 'Пользователь с данным паролем не обнаружен.';
    } else {
      this.redirect()
    }
  }

  private redirect(): void {
    if (!this._restService.auth['isMerch'] || !this._restService.auth['newSession'] || true) {
      this._router.navigate([this._redirectUrl], {relativeTo: this.route.root});
    } else {
      this._router.navigate(['merchandiser'], {relativeTo: this.route.root});
    }
  }

  public sendAuthCode () {
    this._sendTwoFaMesService.get(this._restService.auth['UserOS'])
      .subscribe((res: any) => {
      if (res['err'] !== 'ERROR_NONE') {
        this.msgServ.systemErrorMessage = res['error_message'];
        if (res['expected_otp'].length === 1) {
          if (res['expected_otp'][0] === 'SMS') {
            this.textWhereMes = 'Введите ключ доступа из СМС сообщения'
          } else if (res['expected_otp'][0] === 'APP') {
             this.textWhereMes = 'Введите ключ доступа из приложения Esset Secure Authentication'
          }
        } else {
           this.textWhereMes = 'Введите ключ доступа из СМС сообщения или из приложения Eset'
        }
      }},
        (err: any) => {
      this.msgServ.systemErrorMessage = err;
    }
      // if (res['time_from_success']) {
      //   this.time_to_otp = (600 - res['time_from_success']).toString();
      //   if (this.isGetAuthBut) {
      //     this.timeout(this.time_to_otp)
      //   }
      // }
      // else {
      //   this.time_to_otp = ''
      // }
      );
  }
  public onAuthKeyPress(key) {
    if (key['keyCode'] === 13 && this.otp !== '') {
      this.getOtpResp()
    }
  }
  public getOtpResp() {
    this._getTwoFaService.get({'UserOS': this._restService.auth['UserOS'], 'otp': this.otp, 'UserId': this._restService.auth['id']})
      .subscribe((res: any) => {
        this.otpResp = res;
        this.handleTwoFA();
        if (res.token) {
          document.cookie = 'token=' + res.token;
          // document['auth'] = 'none';
        }
      },
        (err: any) => {
          this.msgServ.systemErrorMessage = err;
        });
  }

  clickToGetMessage() {
    this.isGetAuthBut = true;
    this.sendAuthCode();
  }

  private handleTwoFA() {
    if (this.otpResp['authenticated']) {
      this.redirect()
    } else {
      this.msgServ.systemErrorMessage = 'Введенный код не верен, попробуйте ввести код снова или нажмите "Получить код"';
      this.otp = '';
      // this.sendAuthCode();
    }
  }
  public clickEnter() {
    this.getOtpResp()
  }

  // private timeout(time) {
  //   this.isGetAuthBut = false;
  //   let time_left = (time / 60).toFixed(0);
  //   this.msgServ.systemErrorMessage = 'До следующей отправки кода осталось ' + time_left + ' минут';
  //   this.otp = '';
  // }
}
