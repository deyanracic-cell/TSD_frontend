import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material';
import { BoxCalculatorValue, CalculatorInput } from '../modal-calculator-helpers';

@Component({
  selector: 'app-modal-calculator-box-piece',
  templateUrl: './modal-calculator-box-piece.component.html',
  styleUrls: ['./modal-calculator-box-piece.component.css']
})
export class ModalCalculatorBoxPieceComponent implements OnInit {

  calculator: BoxCalculatorValue = new BoxCalculatorValue();
  mode = 'boxValue';

  constructor(
    public dialogRef: MatDialogRef<ModalCalculatorBoxPieceComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { }

  get value(): CalculatorInput {
    return this.calculator.value;
  }

  get boxValue(): CalculatorInput {
    return this.calculator.boxValue;
  }

  get ratio(): number {
    return this.calculator.ratio;
  }

  ngOnInit() {
    this.dialogRef.afterOpen().subscribe(
      () =>
        this.calculator =
          new BoxCalculatorValue(
            this.data['amount'],
            this.data['addPlus'],
            this.data['unit']['ratio']
          )
    );
  }

  calcInputValue(value: string): void {
    this[this.mode].addValue(value);
  }

  clearInput(): void {
    this[this.mode].clear();
  }

  closeCalculator(): void {
    this.calculateInput();
    if (this.value.formControl.valid) {
      this.dialogRef.close({value: this.value.value})
    }
  }

  calculateInput(): void {
    if (this.mode === 'boxValue') {
      this.calculator.calculateBox();
    } else {
      this.calculator.value.calculate();
    }
  }

}
