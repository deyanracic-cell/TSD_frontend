import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReplenishmentToCartComponent } from './replenishment-to-cart.component';

describe('ReplenishmentToCartComponent', () => {
  let component: ReplenishmentToCartComponent;
  let fixture: ComponentFixture<ReplenishmentToCartComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReplenishmentToCartComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReplenishmentToCartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
