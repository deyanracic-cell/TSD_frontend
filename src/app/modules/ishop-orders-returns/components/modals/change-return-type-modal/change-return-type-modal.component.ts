import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from "@angular/material/dialog";

@Component({
  selector: 'app-change-return-type-modal',
  templateUrl: './change-return-type-modal.component.html',
  styleUrls: ['./change-return-type-modal.component.css']
})
export class ChangeReturnTypeModalComponent implements OnInit {

  returnTypes: {type: string, showValue: string}[] = []

  constructor(
    private dialogRef: MatDialogRef<ChangeReturnTypeModalComponent>,
    @Inject(MAT_DIALOG_DATA) data: {returnTypes: {type: string, showValue: string}[]}
  ) {
    this.returnTypes = data.returnTypes
  }

  ngOnInit() {
  }

  changeReturnType(returnType: string) {
    this.dialogRef.close(returnType)
  }

}
