import { Component, Inject, OnInit } from '@angular/core';
import { MAT_BOTTOM_SHEET_DATA, MatBottomSheetRef } from '@angular/material';

@Component({
  selector: 'app-replenishment-replenish-all',
  templateUrl: './replenishment-replenish-all.component.html',
  styleUrls: ['./replenishment-replenish-all.component.css']
})
export class ReplenishmentReplenishAllComponent implements OnInit {

  constructor(
    private bottomSheetRef: MatBottomSheetRef<ReplenishmentReplenishAllComponent>,
    @Inject(MAT_BOTTOM_SHEET_DATA) public data: any
  ) { }

  ngOnInit() {
  }

  close(result: boolean): void {
    this.bottomSheetRef.dismiss(result);
  }

}
