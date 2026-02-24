import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfirmNextPalletComponent } from './confirm-next-pallet.component';

describe('ConfirmNextPalletComponent', () => {
  let component: ConfirmNextPalletComponent;
  let fixture: ComponentFixture<ConfirmNextPalletComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ConfirmNextPalletComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ConfirmNextPalletComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
