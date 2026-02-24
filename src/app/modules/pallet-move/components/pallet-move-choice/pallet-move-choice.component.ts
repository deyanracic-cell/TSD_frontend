import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { PalletMoveService } from '../../services/pallet-move.service';

@Component({
  selector: 'app-pallet-move-choice',
  templateUrl: './pallet-move-choice.component.html',
  styleUrls: ['./pallet-move-choice.component.css']
})
export class PalletMoveChoiceComponent implements OnInit {

  errorMsg: string;
  successMsg: string;

  neibourPallet: any;

  constructor(
    private palletMoveService: PalletMoveService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.neibourPallet = palletMoveService.neibourPallet;
  }

  ngOnInit() {
    this.errorMsg = '';
    this.successMsg = '';
  }

  download(p: number): void {
    let pos: number;

    if (!this.palletMoveService.neibourPallet.hasOwnProperty('ext') &&
       !this.palletMoveService.neibourPallet.ext.hasOwnProperty('position')) {
      this.errorMsg = 'Данный паллет не имеет позиции в ряду';
      return;
    }

    if (p === -1 && this.palletMoveService.neibourPallet.ext.position === 1) {
      pos = 1;
    } else if (p === -1 && this.palletMoveService.neibourPallet.ext.position > 1) {
      pos = this.palletMoveService.neibourPallet.ext.position;
    } else if (p === 1) {
      pos = this.palletMoveService.neibourPallet.ext.position + 1;
    }

    this.palletMoveService
        .movePalletToMpInARow(
          this.palletMoveService.pallet.barcode,
          this.neibourPallet.ext.sitebarcode,
          pos )
        .subscribe(
          (res: any) => {
            if (res.error === false) {
              this.palletMoveService.pallet = 0;
              this.palletMoveService.neibourPallet = 0;
              this.router.navigate(['palletmove'], {relativeTo: this.route.root});
            } else {
              this.errorMsg = res.mes;
            }
          },
          (err: any) => this.errorMsg = err
        );

  }

  goToNewPallet(): void {
    this.palletMoveService.pallet = this.palletMoveService.neibourPallet;
    this.palletMoveService.neibourPallet = 0;
    this.router.navigate(['palletmove'], {relativeTo: this.route.root});
  }
}
