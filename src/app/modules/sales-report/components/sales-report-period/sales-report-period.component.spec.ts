import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesReportPeriodComponent } from './sales-report-period.component';

describe('SalesReportPeriodComponent', () => {
  let component: SalesReportPeriodComponent;
  let fixture: ComponentFixture<SalesReportPeriodComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SalesReportPeriodComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SalesReportPeriodComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
