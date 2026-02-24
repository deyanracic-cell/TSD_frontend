import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PalletConsistTaskConfirmComponent } from './pallet-consist-task-confirm.component';

describe('PalletConsistTaskConfirmComponent', () => {
  let component: PalletConsistTaskConfirmComponent;
  let fixture: ComponentFixture<PalletConsistTaskConfirmComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PalletConsistTaskConfirmComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PalletConsistTaskConfirmComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
