import { Component, OnInit, Inject, ViewChild } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material";

interface IParamsInput {
  title: string,
  content?: string,
  buttonYes?: boolean,
  buttonNo?: boolean,
  default?: number
  prepare?: Function
}

@Component({
  selector: 'app-input-modal',
  templateUrl: './input.component.html',
  styleUrls: ['./input.component.css']
})
export class InputComponent implements OnInit {

  value: number | string

  constructor(
    public dialogRef: MatDialogRef<InputComponent>,
    @Inject(MAT_DIALOG_DATA) public data: IParamsInput
  ) {}

  ngOnInit() {
    this.value = this.data.default
  }

  input(event) {
    const value = this.data.prepare
    ? this.data.prepare(event.target.value)
    : event.target.value
    event.target.value = value
    this.value = value
  }

}
