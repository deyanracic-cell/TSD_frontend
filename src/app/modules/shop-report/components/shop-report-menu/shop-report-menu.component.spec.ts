import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ShopReportMenuComponent } from './shop-report-menu.component';

describe('ShopReportMenuComponent', () => {
  let component: ShopReportMenuComponent;
  let fixture: ComponentFixture<ShopReportMenuComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ShopReportMenuComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ShopReportMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should be created', () => {
    expect(component).toBeTruthy();
  });
});
