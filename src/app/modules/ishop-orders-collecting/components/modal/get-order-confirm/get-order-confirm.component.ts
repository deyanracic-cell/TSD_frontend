import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material';

@Component({
  selector: 'app-get-order-confirm',
  templateUrl: './get-order-confirm.component.html',
  styleUrls: ['./get-order-confirm.component.css']
})
export class GetOrderConfirmComponent implements OnInit {

  constructor(
    public dialogRef: MatDialogRef<GetOrderConfirmComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { }

  ngOnInit() {
  }

}
