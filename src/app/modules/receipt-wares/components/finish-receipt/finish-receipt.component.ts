import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';

import { ActivatedRoute, Router } from '@angular/router';
import { IPalletOfTask, IWaresOfConfirmationOrder } from '../../models/receipt';
import { CommonReceiptService } from '../../services/common.service';
import { StorePalletsReceiptService } from '../../store/store-pallets-receipt.service';
import { StoreReceiptService } from '../../store/store-receipt.service';




@Component({
  selector: 'finish-receipt',
  templateUrl: './finish-receipt.component.html',
  styleUrls: ['./finish-receipt.component.css']
})
export class FinishReceiptComponent implements OnInit {

  confirmationOrderNames: string[] = []

  constructor(
    private router: Router,

    private route: ActivatedRoute,
    private dialog: MatDialog,
    public store: StoreReceiptService,
    public palletsStore: StorePalletsReceiptService,
    public commonServices: CommonReceiptService
  ) { }



  ngOnInit() {
    this.store.clearStates();
    this.palletsStore.clearPalletsStates();
    this.confirmationOrderNames = this.store.invoiceСonfirmation;
  }

  redirectInOneScreen(){
    this.commonServices.redirect('./', this.route)
  }

}
