import { Injectable } from '@angular/core';
import {ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot} from '@angular/router';
import { MenuService } from './menu.service';
import { SystemMessageService } from './system-message.service';
import { Observable } from 'rxjs/Observable';

@Injectable()
export class CheckModuleAvailableGuardService implements CanActivate {
  private listLoaded: boolean;
  private count: number;
  private resp: boolean;
  constructor(private _router: Router,
              private _menuService: MenuService,
              private _systemMesService: SystemMessageService
  ) { }
  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> | boolean {
    this.listLoaded = false;
    // return true
    return this.checkModule(route);
  }

  private checkModule(route): boolean {
    this.count = 0;
    if (this._menuService.modulesList) {
      return this.checkTheList(route);
    }
    else {
      this._systemMesService.systemErrorMessage = 'Нет списка доступных ресурсов. Выберете ресурс';
      this._router.navigate(['menu']);
      return false
    }
  }
  private checkTheList(route) {
    for (let item of this._menuService.modulesList['data']) {
      if (item['typecode'] === route['routeConfig']['typecode']) {
        return true
      }
    }
    this._systemMesService.systemErrorMessage = 'У вас нет прав доступа к запрашиваемому ресурсу';
    this._router.navigate(['menu']);
    return false

  }
}
