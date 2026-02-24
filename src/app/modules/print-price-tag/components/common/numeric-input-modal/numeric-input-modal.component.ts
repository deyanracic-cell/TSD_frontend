import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material';

@Component({
  selector: 'app-numeric-input',
  templateUrl: './numeric-input-modal.component.html',
  styleUrls: ['./numeric-input-modal.component.scss']
})
export class NumericInputModalComponent implements OnInit {

  value = '';

  constructor(public dialogRef: MatDialogRef<NumericInputModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { defaultValue: number, format: string },

  ) { }

  ngOnInit() { }

  valid(value: string): boolean {
    return +value > 0
  }

  inputValue(value: string) {
    if (value === 'x') {
      this.value = '';
      return;
    }
    if (value === '-') {
      this.deleteSymbol();
      return;
    }
    this.value = this.value.concat(value);
  }

  deleteSymbol() {
    this.value = this.value.slice(0, -1);
  }

}
