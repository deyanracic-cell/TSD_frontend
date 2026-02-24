import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReplenishmentPalletOldComponent } from './replenishment-pallet-old.component';

describe('ReplenishmentPalletOldComponent', () => {
  let component: ReplenishmentPalletOldComponent;
  let fixture: ComponentFixture<ReplenishmentPalletOldComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReplenishmentPalletOldComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReplenishmentPalletOldComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
