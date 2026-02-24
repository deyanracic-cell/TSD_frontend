import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";

@Component({
  selector: 'app-complete-modal',
  templateUrl: './transition-modal.component.html',
  styleUrls: ['./transition-modal.component.css']
})
export class TransitionModalComponent implements OnInit {

  constructor(private dialogRef: MatDialogRef<TransitionModalComponent>,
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
