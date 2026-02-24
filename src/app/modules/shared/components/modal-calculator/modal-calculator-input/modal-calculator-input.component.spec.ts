import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalCalculatorInputComponent } from './modal-calculator-input.component';

describe('ModalCalculatorInputComponent', () => {
  let component: ModalCalculatorInputComponent;
  let fixture: ComponentFixture<ModalCalculatorInputComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ModalCalculatorInputComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ModalCalculatorInputComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
