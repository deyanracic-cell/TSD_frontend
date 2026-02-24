import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material';
import { BoxWeightCalculatorValue, CalculatorInput } from '../modal-calculator-helpers';

@Component({
  selector: 'app-modal-calculator-box-weight',
  templateUrl: './modal-calculator-box-weight.component.html',
  styleUrls: ['./modal-calculator-box-weight.component.css']
})
export class ModalCalculatorBoxWeightComponent implements OnInit {

  calculator: BoxWeightCalculatorValue;
  mode = 'boxValue';
  private _boxWeight = false;

  constructor(
    public dialogRef: MatDialogRef<ModalCalculatorBoxWeightComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { }

  get value(): CalculatorInput {
    return this.calculator.value;
  }
  get boxWeight() {
    return this._boxWeight;
  }
  set boxWeight(value) {
    this.mode = 'value';
    this._boxWeight = value;
  }
  get modes() {
    return this.calculator.modes
      .filter(
        mode => this._boxWeight ?
          ['value', 'tareWeight', 'tareQuantity', 'gross'].some(key => key === mode) :
          ['value', 'boxValue'].some(key => key === mode)
      );
  }

  ngOnInit() {
    this.dialogRef.afterOpen().subscribe(
      () => {
        this.calculator = new BoxWeightCalculatorValue(
          this.data['amount'], this.data['addPlus'], this.data['unit']['ratio']
        );
        if (this.data['boxWeight']) {
          this.boxWeight = true;
        }
        this.switchMode(this.mode);
      }
    );
  }

  calcInputValueSlice(mode): void {
    this.calculator[mode].backspace();
  }

  calcInputValue(value: string): void {
    this.calculator[this.mode].addValue(value);
  }

  clearInput(): void {
    this.calculator[this.mode].clear();
  }

  calculateInput(): void {
    switch (this.mode) {
      case 'value':
        this.value.calculate();
        break;
      case 'tareWeight':
      case 'tareQuantity':
      case 'gross':
        this.calculator.calculateValue();
        this.mode = 'value';
        break;
      case 'boxValue':
        break;
      default:
        break;
    }
  }

  closeCalculator(): void {
    if (this.value.formControl.valid) {
      this.dialogRef.close({value: this.value.value});
    }
  }

  switchMode(mode: string): void {
    this.mode = mode;
    if (this.boxWeight) {
      this.calculator.switchWeightMode(mode);
    } else {
      this.calculator.switchMode(mode);
    }
  }
}
