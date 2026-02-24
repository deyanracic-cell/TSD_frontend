import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PalletConsistReconciliationComponent } from './pallet-consist-reconciliation.component';

describe('PalletConsistReconciliationComponent', () => {
  let component: PalletConsistReconciliationComponent;
  let fixture: ComponentFixture<PalletConsistReconciliationComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PalletConsistReconciliationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PalletConsistReconciliationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
