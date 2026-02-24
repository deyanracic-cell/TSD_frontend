import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalCalculatorPieceComponent } from './modal-calculator-piece.component';

describe('ModalCalculatorPieceComponent', () => {
  let component: ModalCalculatorPieceComponent;
  let fixture: ComponentFixture<ModalCalculatorPieceComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ModalCalculatorPieceComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ModalCalculatorPieceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
