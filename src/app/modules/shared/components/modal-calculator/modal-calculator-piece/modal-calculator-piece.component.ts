import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material';
import { CalculatorInput, CalculatorValue } from '../modal-calculator-helpers';

@Component({
  selector: 'app-modal-calculator-piece',
  templateUrl: './modal-calculator-piece.component.html',
  styleUrls: ['./modal-calculator-piece.component.css']
})
export class ModalCalculatorPieceComponent implements OnInit {

  calculator: CalculatorValue;

  constructor(
    public dialogRef: MatDialogRef<ModalCalculatorPieceComponent>,
    @Inject(MAT_DIALOG_DATA) public data: {
      name?: string,
      code?: string,
      amount?: string,
      addPlus?: boolean,
    }|Object
  ) {}

  get value(): CalculatorInput {
    return this.calculator.value;
  }

  ngOnInit() {
    this.dialogRef.afterOpen().subscribe(
      () => this.calculator = new CalculatorValue(this.data['amount'], this.data['addPlus'])
    );
  }

  calculateInput(): number {
    return this.calculator.value.calculate();
  }

  closeCalculator(): void {
    if (this.value.formControl.valid) {
      this.dialogRef.close({value: this.value.value});
    }
  }

  calcInputValueSlice(): void {
    this.calculator.value.backspace();
  }

  clearInput(): void {
    this.calculator.value.clear();
  }

  calcInputValue(arg: string): void {
    this.calculator.value.addValue(arg);
  }

}
