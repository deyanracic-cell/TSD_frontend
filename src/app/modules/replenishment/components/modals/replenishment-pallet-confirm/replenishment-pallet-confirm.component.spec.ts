import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReplenishmentPalletConfirmComponent } from './replenishment-pallet-confirm.component';

describe('ReplenishmentPalletConfirmComponent', () => {
  let component: ReplenishmentPalletConfirmComponent;
  let fixture: ComponentFixture<ReplenishmentPalletConfirmComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReplenishmentPalletConfirmComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReplenishmentPalletConfirmComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
