import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { RestService } from '../../shared/services/rest.service';

@Injectable({
  providedIn: 'root'
})
export class MerchandiserControlGuard implements CanActivate {

  constructor(
    private restService: RestService,
    private router: Router,
  ) { }


  canActivate(
    next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean> | Promise<boolean> | boolean {
    const res = (this.restService.auth['isMerch'] && this.restService.auth['newSession']);
    if (!res) {
      this.router.navigate(['/login']);
      return false;
    } else {
      return true;
    }
  }
}
