import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalCalculatorBoxPieceComponent } from './modal-calculator-box-piece.component';

describe('ModalCalculatorBoxPieceComponent', () => {
  let component: ModalCalculatorBoxPieceComponent;
  let fixture: ComponentFixture<ModalCalculatorBoxPieceComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ModalCalculatorBoxPieceComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ModalCalculatorBoxPieceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
