import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ShipmentPalletComponent } from './shipment-pallet.component';

describe('ShipmentPalletComponent', () => {
  let component: ShipmentPalletComponent;
  let fixture: ComponentFixture<ShipmentPalletComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ShipmentPalletComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ShipmentPalletComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
