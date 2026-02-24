import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";

@Component({
  selector: 'app-complete-modal',
  templateUrl: './complete-modal.component.html',
  styleUrls: ['./complete-modal.component.css']
})
export class CompleteModalComponent implements OnInit {

  constructor(private dialogRef: MatDialogRef<CompleteModalComponent>,
              @Inject(MAT_DIALOG_DATA) public data: {
                message: string,
                submit: string,
                cancel: string
              }) { }

  ngOnInit() {
  }

  submit() {
    this.dialogRef.close(true);
  }

  cancel() {
    this.dialogRef.close(false);
  }

}
