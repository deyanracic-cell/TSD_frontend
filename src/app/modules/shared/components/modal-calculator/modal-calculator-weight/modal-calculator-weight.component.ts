import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material';
import { calculateInput, CalculatorMessage, WeightCalculatorValue } from '../modal-calculator-helpers';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'app-modal-calculator-weight',
  templateUrl: './modal-calculator-weight.component.html',
  styleUrls: ['./modal-calculator-weight.component.css'],
})
export class ModalCalculatorWeightComponent implements OnInit {

  calculator: WeightCalculatorValue;
  mode = 'value';
  messages = CalculatorMessage;
  private _showAll = false;

  constructor(
    public dialogRef: MatDialogRef<ModalCalculatorWeightComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
  ) { }

  get showAll() {
    return this._showAll;
  }

  set showAll(value) {
    this.switchMode('value');
    this._showAll = value;
  }

  get formGroup(): FormGroup {
    return this.calculator.formGroup;
  }

  ngOnInit() {
    this.dialogRef.afterOpen().subscribe(
      () => this.calculator = new WeightCalculatorValue(this.data['amount'], this.data['addPlus'])
    );
  }

  calcInputValueSlice(mode: string): void {
    this.calculator[mode].backspace();
  }

  calcInputValue(value: string): void {
    this.calculator[this.mode].addValue(value);
  }

  calculateInput(): void {
    this.calculator.calculateValue();
    this.mode = 'value';
  }

  closeCalculator(): void {
    const result = this.calculator.value.value;
    this.mode = 'value';
    if (this.calculator.value.formControl.valid) {
      this.dialogRef.close({value: result});
    }
  }

  calculateValueInput(str: string): number {
    return this.formGroup.valid ? calculateInput(str) : null;
  }

  clearInput(): void {
    this.calculator.value.clear();
  }

  switchMode(mode: string): void {
    this.mode = mode;
    this.calculator.switchWeightMode(mode);
  }
}
