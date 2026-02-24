import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ShopReportPeriodComponent } from './shop-report-period.component';

describe('ShopReportPeriodComponent', () => {
  let component: ShopReportPeriodComponent;
  let fixture: ComponentFixture<ShopReportPeriodComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ShopReportPeriodComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ShopReportPeriodComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should be created', () => {
    expect(component).toBeTruthy();
  });
});
