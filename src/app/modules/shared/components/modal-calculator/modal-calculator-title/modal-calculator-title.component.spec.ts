import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalCalculatorTitleComponent } from './modal-calculator-title.component';

describe('ModalCalculatorTitleComponent', () => {
  let component: ModalCalculatorTitleComponent;
  let fixture: ComponentFixture<ModalCalculatorTitleComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ModalCalculatorTitleComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ModalCalculatorTitleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
