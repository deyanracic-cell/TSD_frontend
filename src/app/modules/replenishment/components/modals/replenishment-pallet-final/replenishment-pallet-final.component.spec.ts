import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReplenishmentPalletFinalComponent } from './replenishment-pallet-final.component';

describe('ReplenishmentPalletFinalComponent', () => {
  let component: ReplenishmentPalletFinalComponent;
  let fixture: ComponentFixture<ReplenishmentPalletFinalComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReplenishmentPalletFinalComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReplenishmentPalletFinalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
