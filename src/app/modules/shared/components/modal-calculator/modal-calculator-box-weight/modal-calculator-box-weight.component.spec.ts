import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalCalculatorBoxWeightComponent } from './modal-calculator-box-weight.component';

describe('ModalCalculatorBoxWeightComponent', () => {
  let component: ModalCalculatorBoxWeightComponent;
  let fixture: ComponentFixture<ModalCalculatorBoxWeightComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ModalCalculatorBoxWeightComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ModalCalculatorBoxWeightComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
