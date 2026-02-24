import { Component, OnInit } from '@angular/core';
import {MatDialogRef} from "@angular/material/dialog";

@Component({
  selector: 'app-cancel-order-confirm-dialog',
  templateUrl: './cancel-order-confirm-dialog.component.html',
  styleUrls: ['./cancel-order-confirm-dialog.component.css']
})
export class CancelOrderConfirmDialogComponent implements OnInit {

  constructor(
    public dialogRef: MatDialogRef<CancelOrderConfirmDialogComponent>
  ) { }

  ngOnInit() {
  }

  closeDialog() {
    this.dialogRef.close()
  }

}
