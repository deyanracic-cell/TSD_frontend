import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { IshopZoneManagementStore } from '../store/ishop-zone-management.store';

@Injectable()
export class IshopZoneManagementGuard implements CanActivate {

  constructor(private store: IshopZoneManagementStore) {  }

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot):
    Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    return this.store.getZones().then(() => true).catch(() => false);
  }

}
