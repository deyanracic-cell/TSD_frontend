import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalCalculatorKeyboardComponent } from './modal-calculator-keyboard.component';

describe('ModalCalculatorKeyboardComponent', () => {
  let component: ModalCalculatorKeyboardComponent;
  let fixture: ComponentFixture<ModalCalculatorKeyboardComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ModalCalculatorKeyboardComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ModalCalculatorKeyboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
