import { Component, OnInit } from '@angular/core';
import { MatDialogRef } from "@angular/material/dialog";

@Component({
  selector: 'app-cancel-mode',
  templateUrl: './cancel-mode.component.html',
  styleUrls: ['./cancel-mode.component.scss']
})
export class CancelModeComponent implements OnInit {

  constructor(private dialogRef: MatDialogRef<CancelModeComponent>) { }

  ngOnInit() {
  }

  returnWares() {
    this.dialogRef.close('return')
  }

  moveWaresOnAnotherPackingList() {
    this.dialogRef.close('move')
  }

  cancel() {
    this.dialogRef.close('cancel')
  }

}
