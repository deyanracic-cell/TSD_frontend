import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { AreYouSureComponent } from '../../../shared/components/are-you-sure/are-you-sure.component';
import { AcceptanceService } from '../../services/acceptance.service';
import { PalletService } from '../../../shared/services/pallet.service';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';

@Component({
  selector: 'app-acceptance-list',
  templateUrl: './acceptance-list.component.html',
  styleUrls: ['./acceptance-list.component.css']
})
export class AcceptanceListComponent implements OnInit {

  @ViewChild(AreYouSureComponent)
  areYouSure: AreYouSureComponent;

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  waresSet: Array<any>;
  wares: any;

  errorMsg: string;
  successMsg: string;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private localService: AcceptanceService,
    private palletService: PalletService
  ) { }

  ngOnInit() {
    this.waresSet = this.localService.waresSet || [];
    this.wares = {};
    this.clearMsg();
  }

  private handleError(msg: string): void {
    this.errorMsg = msg;
    this.rbs.finalScreen();
  }

  private clearMsg(): void {
    this.errorMsg = '';
    this.successMsg = '';
  }

  compliteWork(): void {
    this.areYouSure.open('Завершение задания', 'Вы уверены, что хотите завершить задание?', '', 'endTask');
  }

  goToScanComponent(): void {
    this.router.navigate(['scanner'], {relativeTo: this.route.parent});
  }

  removePosition(wares: any): void {
    this.clearMsg();
    this.wares = wares;
    this.areYouSure.open();
  }

  handleEvent(event: any): void {
    if (event.modificator === 'endTask') {
      this.sendWaresToPallet();
    } else {
      if (event.value) {
        if (this.localService.removeFromWaresSet(this.wares)) {
          this.successMsg = 'Позиция ' + this.wares.name + ' была успешно удалена из списка';
        } else {
          this.errorMsg = 'Позиция ' + this.wares.name + ' не была найдена на паллете';
        }
      }
    }
  }

  private sendWaresToPallet(): void {
    this.rbs.setDownloadScreen();

    this.palletService
      .moveFromOutsideToPallet(
        this.localService.palletBarcode,
        this.localService.palletSite,
        this.localService.waresSet )
      .subscribe(
        (res: any) => {
          if (res.error === false) {
            this.localService.clean();
            this.router.navigate(['menu'], {relativeTo: this.route.root});
          } else {
            this.errorMsg = res.mes;
            this.rbs.finalScreen();
          }
        },
        (err: any) => this.handleError(err)
      );
  }
}
