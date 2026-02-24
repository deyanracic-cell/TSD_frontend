import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";

@Component({
  selector: 'app-window-confirm',
  templateUrl: './window-confirm.component.html',
  styleUrls: ['./window-confirm.component.css']
})
export class WindowConfirmComponent implements OnInit {

  constructor(private dialogRef: MatDialogRef<WindowConfirmComponent>,
              @Inject(MAT_DIALOG_DATA) public data: { message: string, submit: string, cancel: string }) { }

  ngOnInit() {
  }

  submit() {
    this.dialogRef.close(true);
  }

  cancel() {
    this.dialogRef.close(false);
  }

}
