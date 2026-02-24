import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CouponValidationRoutingModule } from './coupon-validation-routing.module';
import { CouponValidationComponent } from './components/coupon-validation/coupon-validation.component';
import { SharedModule } from '../shared/shared.module';
import { CouponValidationService } from './services/coupon-validation.service';
import { FormsModule, NG_VALIDATORS, ReactiveFormsModule } from '@angular/forms';
import { CouponValidationAltComponent } from './components/modal/coupon-validation-alt/coupon-validation-alt.component';

@NgModule({
  imports: [
    CommonModule,
    CouponValidationRoutingModule,
    SharedModule,
    FormsModule,
    ReactiveFormsModule,
  ],
  declarations: [CouponValidationComponent, CouponValidationAltComponent],
  providers: [
    CouponValidationService,
  ],
  entryComponents: [
    CouponValidationAltComponent
  ]
})
export class CouponValidationModule { }
