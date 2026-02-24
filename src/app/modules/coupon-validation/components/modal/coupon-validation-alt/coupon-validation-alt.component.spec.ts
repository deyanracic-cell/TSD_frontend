import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CouponValidationAltComponent } from './coupon-validation-alt.component';

describe('CouponValidationAltComponent', () => {
  let component: CouponValidationAltComponent;
  let fixture: ComponentFixture<CouponValidationAltComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CouponValidationAltComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CouponValidationAltComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
