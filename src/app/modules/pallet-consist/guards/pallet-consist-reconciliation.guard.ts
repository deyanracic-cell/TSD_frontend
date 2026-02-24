import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { ReconciliationService } from '../services/reconciliation.service';

@Injectable({
  providedIn: 'root'
})
export class PalletConsistReconciliationGuard implements CanActivate {

  constructor(
    private service: ReconciliationService,
    private router: Router
  ) {}

  canActivate(
    next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean> | Promise<boolean> | boolean {
    if (this.service.task$.getValue()) {
      return true;
    } else {
      this.router.navigate(['/palletconsist']).then();
      return false;
    }
  }
}
