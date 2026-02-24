import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalCalculatorWeightComponent } from './modal-calculator-weight.component';

describe('ModalCalculatorWeightComponent', () => {
  let component: ModalCalculatorWeightComponent;
  let fixture: ComponentFixture<ModalCalculatorWeightComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ModalCalculatorWeightComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ModalCalculatorWeightComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
