import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TodayShopReportComponent } from './today-shop-report.component';

describe('TodayShopReportComponent', () => {
  let component: TodayShopReportComponent;
  let fixture: ComponentFixture<TodayShopReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TodayShopReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TodayShopReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should be created', () => {
    expect(component).toBeTruthy();
  });
});
