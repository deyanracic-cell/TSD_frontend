import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GetOrderConfirmComponent } from './get-order-confirm.component';

describe('GetOrderConfirmComponent', () => {
  let component: GetOrderConfirmComponent;
  let fixture: ComponentFixture<GetOrderConfirmComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GetOrderConfirmComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GetOrderConfirmComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
