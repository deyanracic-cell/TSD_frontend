import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from "@angular/material/dialog";
import {ISupplier} from "../../../models/suppliers-models";

@Component({
  selector: 'app-complete-modal',
  templateUrl: './complete-modal.component.html',
  styleUrls: ['./complete-modal.component.css']
})
export class CompleteModalComponent implements OnInit {
  constructor(private dialogRef: MatDialogRef<CompleteModalComponent>,
              @Inject(MAT_DIALOG_DATA) public data:  ISupplier) {
  }

  ngOnInit() {
  }

  submit() {
    this.dialogRef.close(true);
  }

  cancel() {
    this.dialogRef.close(false);
  }
}
