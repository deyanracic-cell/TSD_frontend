import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { CouponValidationComponent } from './components/coupon-validation/coupon-validation.component';

const routes: Routes = [
  {
    path: '',
    component: CouponValidationComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CouponValidationRoutingModule { }
