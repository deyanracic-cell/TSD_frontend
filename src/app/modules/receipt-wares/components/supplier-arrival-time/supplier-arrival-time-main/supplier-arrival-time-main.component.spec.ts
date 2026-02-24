import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SupplierArrivalTimeMainComponent } from './supplier-arrival-time-main.component';

describe('SupplierArrivalTimeMainComponent', () => {
  let component: SupplierArrivalTimeMainComponent;
  let fixture: ComponentFixture<SupplierArrivalTimeMainComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SupplierArrivalTimeMainComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SupplierArrivalTimeMainComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
