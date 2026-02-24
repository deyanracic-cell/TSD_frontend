import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { RestService } from './rest.service';
import { SystemMessageService } from './system-message.service';

@Injectable()
export class NeedActivationGuardService implements CanActivate {
  constructor(private router: Router,
              private _systemMesService: SystemMessageService,
              private _restService: RestService
  ) {}
  canActivate() {
    return this.checkIfAuthorised()
  }

  checkIfAuthorised() {
    const auth = this._restService.auth;
    if (!auth['id']) {
      // console.log('notAuth');
      this._systemMesService.systemErrorMessage = 'Авторизируйтесь, пожалуйста';
      this.router.navigate(['login']);
      return false
    } else {
      // if (document.cookie && document.cookie.match(/userid=(\d+);?/)[1]) {
      return true;
    }
  }
}
