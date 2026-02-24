import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router'
import { BarcodeService } from '../../../shared/services/barcode.service'

import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component'
import { SystemMessageService } from '../../../shared/services/system-message.service'

import { ComplicatedInventoryService } from '../../services/complicated-inventory.service'

import { NewBarcodeTypes as BarcodeTypes } from '../../../../models/barcode-types.model'
import { Wares } from '../../classes/wares'

import { Tasks } from '../../enums/tasks.enum'

@Component({
  selector: 'app-site-and-pallet',
  templateUrl: './site-and-pallet.component.html',
  styleUrls: ['./site-and-pallet.component.css'],
  encapsulation: ViewEncapsulation.None
})
export class SiteAndPalletComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  commandText: string;
  findText: string;
  private currentBarcodeType: string;
  barcode: string;
  showAdditionalBarcode: boolean;
  public location: string;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private barcodeService: BarcodeService,
    private msgService: SystemMessageService,
    public localService: ComplicatedInventoryService
  ) { }

  ngOnInit() {
    if (this.localService.site) {
      this.rbs.finalScreen();
      this.location = this.localService.site.name;
      // if (this.localService.site.palletBarcode === '' || /^[PV]{2}\d+$/.exec(this.localService.site.palletBarcode) !== null) {
      if (!this.localService.site.palletBarcode) {
        this.commandText = `Отсканируйте ШК местоположения: `;
        this.findText = `ШК местоположения`;
        this.currentBarcodeType = BarcodeTypes.site;
        this.barcode = this.localService.site.siteBarcode;
        this.commandText = this.commandText + this.location;
        this.showAdditionalBarcode = false
      }
      else {
        this.commandText = `Отсканируйте ШК паллета: `;
        this.findText = `ШК паллета`;
        this.currentBarcodeType = BarcodeTypes.pallet;
        this.barcode = this.localService.site.palletBarcode;
        this.commandText = this.commandText + this.barcode + ' на месте: ' + this.location;
        this.showAdditionalBarcode = true
      }
    } else {
      this.router.navigate(['load-tasks'], {relativeTo: this.route.parent})
    }
    // if (this.localService.taskPalletActive) {
    //   this.getWaresList()
    // }
  }

  handleFind(event: Object): void {
    this.rbs.setDownloadScreen();
    this.acceptBarcode(event['value'])
  }

  onScan(value) {
    this.handleFind({value})
  }

  private acceptBarcode(value) {
    this.barcodeService
        .identifyBarcode(value)
        .subscribe(
          (res: any) => this.handleFindGoodAnswer(res),
          (err: any) => this.handleFindBadAnswer(err),
          () => this.rbs.finalScreen()
        )
  }

  private handleFindGoodAnswer(ans: Object): void {
    if (!ans['error']) {
      if (this.currentBarcodeType === ans['barcodetype']) {
        if (ans['barcode'] === this.barcode) {
          this.getWaresList()
          // this.handleRouterNav()
        } else {
          this.msgService.systemErrorMessage = 'Отсканирован неверный штрихкод'
        }
      // } else if (this.localService.taskPalletActive && this.attempts < 1) {
      //   this.attempts++;
      //   this.acceptBarcode(this.localService.taskPalletActive['positionBarcode'])
      } else {
        this.msgService.systemErrorMessage = 'Отсканирован не тот тип штрихкода'
      }
    }
  }

  private handleRouterNav(): void {
    const typecode: string = this.localService.typecode;
    // this.router.navigate(['control-scanner'], {relativeTo: this.route.parent});
    // if (typecode === Tasks.inventory) {
      // this.router.navigate(['list'], {relativeTo: this.route.parent})
      this.router.navigate(['scanner'], {relativeTo: this.route.parent})
    // } else if (typecode === Tasks.inventoryControl) {
    //   this.router.navigate(['control-scanner'], {relativeTo: this.route.parent})
    // }
  }

  private handleFindBadAnswer(err: string): void {
    this.msgService.systemErrorMessage = err;
    this.rbs.finalScreen()
  }

  private getWaresList(): void {
    this.localService
        .getDocData()
        .subscribe(
          (res: any) => this.handleGetWaresListGoodAnswer(res),
          (err: any) => this.handleGetWaresListBadAnswer(err),
          () => this.rbs.finalScreen()
        )
  }

  private handleGetWaresListGoodAnswer(ans: Object): void {
    let waresArray = [];
    if (!this.msgService.isError(ans)) {
      this.rbs.finalScreen();
      for (const row of ans['rows']) {
        const waresEl: Wares = new Wares (
          row['wares']['name'],
          row['quantity'],
          row['wares']['code'],
          row['unit'],
          null,
          row['wares']['code'],
          row['visible'],
          row['wares']['compoundAlcohol'] || false
        );
        waresArray.push(waresEl)
      }
      // this.handleRouterNav();
    }
    this.localService.waresList = waresArray;
    this.router.navigate(['scanner'], {relativeTo: this.route.parent})
  }

  private handleGetWaresListBadAnswer(err: string): void {
    this.msgService.systemErrorMessage = err;
    this.rbs.finalScreen()
  }

  ngOnDestroy() {
    this.msgService.clearMessages()
  }

}
