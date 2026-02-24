import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReplenishmentPalletComponent } from './replenishment-pallet.component';

describe('ReplenishmentPalletComponent', () => {
  let component: ReplenishmentPalletComponent;
  let fixture: ComponentFixture<ReplenishmentPalletComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReplenishmentPalletComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReplenishmentPalletComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
