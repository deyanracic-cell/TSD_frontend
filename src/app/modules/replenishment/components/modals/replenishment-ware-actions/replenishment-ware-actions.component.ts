import { Component, Inject, OnInit } from '@angular/core';
import { MAT_BOTTOM_SHEET_DATA, MatBottomSheetRef } from '@angular/material';

@Component({
  selector: 'app-replenishment-ware-actions',
  templateUrl: './replenishment-ware-actions.component.html',
  styleUrls: ['./replenishment-ware-actions.component.css']
})
export class ReplenishmentWareActionsComponent implements OnInit {

  actions: Array<{
    class: string,
    name: string,
    action: string
  }> = [
    {
      name: 'Полка полная',
      class: 'custom-mat-background-primary',
      action: 'FULLSHELF',
    },
    {
      name: 'Нет товара',
      class: 'custom-mat-background-warn',
      action: 'EMPTYPALLET',
    },
  ];

  constructor(
    private bottomSheetRef: MatBottomSheetRef<ReplenishmentWareActionsComponent>,
    @Inject(MAT_BOTTOM_SHEET_DATA) public data: any
  ) { }

  ngOnInit() {
  }

  close(result: string|null): void {
    this.bottomSheetRef.dismiss(result);
  }

}
