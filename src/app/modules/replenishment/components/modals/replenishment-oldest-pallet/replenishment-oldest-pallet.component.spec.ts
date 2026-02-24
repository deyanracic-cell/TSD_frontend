import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReplenishmentOldestPalletComponent } from './replenishment-oldest-pallet.component';

describe('ReplenishmentOldestPalletComponent', () => {
  let component: ReplenishmentOldestPalletComponent;
  let fixture: ComponentFixture<ReplenishmentOldestPalletComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReplenishmentOldestPalletComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReplenishmentOldestPalletComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
