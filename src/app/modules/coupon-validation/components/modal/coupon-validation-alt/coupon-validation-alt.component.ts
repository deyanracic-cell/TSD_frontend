import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material';

@Component({
  selector: 'app-coupon-validation-alt',
  templateUrl: './coupon-validation-alt.component.html',
  styleUrls: ['./coupon-validation-alt.component.css']
})
export class CouponValidationAltComponent implements OnInit {

  constructor(
    public dialogRef: MatDialogRef<CouponValidationAltComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { }

  ngOnInit() {
  }

}
