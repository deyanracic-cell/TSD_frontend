import { TestBed, inject } from '@angular/core/testing';

import { CouponValidationService } from './coupon-validation.service';

describe('CouponValidationService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CouponValidationService]
    });
  });

  it('should be created', inject([CouponValidationService], (service: CouponValidationService) => {
    expect(service).toBeTruthy();
  }));
});
