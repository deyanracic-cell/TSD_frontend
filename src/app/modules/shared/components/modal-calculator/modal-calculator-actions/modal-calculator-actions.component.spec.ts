import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalCalculatorActionsComponent } from './modal-calculator-actions.component';

describe('ModalCalculatorActionsComponent', () => {
  let component: ModalCalculatorActionsComponent;
  let fixture: ComponentFixture<ModalCalculatorActionsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ModalCalculatorActionsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ModalCalculatorActionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
