import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkWithPalletMixPrintComponent } from './work-with-pallet-mix-print.component';

describe('WorkWithPalletMixPrintComponent', () => {
  let component: WorkWithPalletMixPrintComponent;
  let fixture: ComponentFixture<WorkWithPalletMixPrintComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ WorkWithPalletMixPrintComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WorkWithPalletMixPrintComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
