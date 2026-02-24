import { Injectable } from '@angular/core';
import { ReplenishmentService } from '../services/replenishment.service';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs';

@Injectable()
export class ReplenishmentTaskGuard implements CanActivate {
  constructor(
    private service: ReplenishmentService,
    private router: Router,
  ) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot):
    Observable<boolean> | Promise<boolean> | boolean {
    if (!this.service.direction) {
      this.router.navigate(['replenishment']);
      return false;
    }
    return true;
  }
}
