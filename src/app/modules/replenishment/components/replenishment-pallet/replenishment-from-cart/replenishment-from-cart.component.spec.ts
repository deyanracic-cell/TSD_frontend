import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReplenishmentFromCartComponent } from './replenishment-from-cart.component';

describe('ReplenishmentFromCartComponent', () => {
  let component: ReplenishmentFromCartComponent;
  let fixture: ComponentFixture<ReplenishmentFromCartComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReplenishmentFromCartComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReplenishmentFromCartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
