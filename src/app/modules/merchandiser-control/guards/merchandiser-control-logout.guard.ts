import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { RestService } from '../../shared/services/rest.service';

@Injectable({
  providedIn: 'root'
})
export class MerchandiserControlLogoutGuard implements CanActivate {
  constructor(
    private restService: RestService,
    private router: Router,
  ) {}

  canActivate(
    next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean> | Promise<boolean> | boolean {
    const res = this.restService.auth['isMerch'];
    if (!res) {
      this.router.navigate(['/menu']);
      return false;
    } else {
      return true;
    }
  }
}
