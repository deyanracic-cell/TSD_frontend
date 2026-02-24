import { Component, OnInit, ViewChild } from '@angular/core';
import { StorageService } from '../../services/storage.service';
import { ActivatedRoute, Router } from '@angular/router';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { Location } from '@angular/common';

@Component({
  selector: 'app-pallets-list',
  templateUrl: './pallets-list.component.html',
  styleUrls: ['./pallets-list.component.css']
})
export class PalletsListComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  public load: boolean;
  public palletsData: Array<Object>;
  public waresToShow: string;
  public placeholderName: string;
  private previousUrl: string;

  constructor(public _storageService: StorageService,
              private router: Router,
              private route: ActivatedRoute,
              private _barcodeService: BarcodeService,
              private _systemMesService: SystemMessageService,
              private _location: Location
  ) {}

  ngOnInit() {
    if (!this._storageService.task) {
      this.router.navigate(['task'], {relativeTo: this.route.parent})
    } else {
      this.prepareParams()
    }
  }

  private prepareParams() {
    this.load = true;
    this.palletsData = [];
    this.waresToShow = '';
    this.placeholderName = 'ШК товара';
    this.preparePalletsData()

  }
  private preparePalletsData() {
    this._storageService.task.products_to_scan.forEach(x => {
      if (x['pallets'].length > 0) {
        x['pallets'].forEach(pallet => {
          if (!this.checkIfPalletAdded(pallet)) {
            this.palletsData.push({
              'palletBarcode': pallet['barcode'],
              wares: [
              ],
            });
          }
          this.palletsData[this.palletsData.length - 1]['wares'].push({
            'name': x['waresName'],
            'count': pallet['unitCount'],
            'code': x['waresCode']
          })
        })
      }
    });
    this.palletsData.forEach(x=>{
      x['palletAmount'] = x['wares'].map(war=>war['count']).reduce((summa, next)=>summa+next);
    });
    this.countChosenAmountOnPallet();
    this.load = false;
  }

  public countChosenAmountOnPallet() {
    if (this._storageService.product) {
      this.palletsData.forEach(x => {
        x['wares'].forEach(wares => {
          if (wares['code'] === this._storageService.product.waresCode) {
            x['countOfChosenGood'] = wares['count']
          }
        })
      });
    }
  }

  private checkIfPalletAdded(pallet): boolean {
    let answer = false;
    this.palletsData.forEach(x => {
      if (x['palletBarcode'] === pallet['barcode']) {
        answer = true
      }
    });
    return answer
  }

  public manageScan(scan) {
    this.load = true;
    this.rbs.setDownloadScreen();
    this._barcodeService.identifyBarcode(scan['value'])
      .subscribe(
        (res:any)=> {
          if (!res.error) {
            if (res['barcodetype'] === 'WARES') {
              this._storageService.createProduct(res['data']);
              this._storageService.task.products_to_scan.forEach(x=> {
                if (x['waresCode'] === this._storageService.product.waresCode) {
                  this._storageService.product.scanned_amount = x['unitCount'];
                  this._storageService.product.pallets = x['pallets']
                }
              });
              this.countChosenAmountOnPallet();
              this.finish();
            } else {
              this.finish('Отсканируйте ШК товара')
            }
          } else {
            this.finish(res.message)
          }
        }, (err: any) => this.finish(err)
        )
  }

  onScan(value) {
    this.manageScan({value})
  }

  private finish(mes = '') {
    if (mes) {
      this._systemMesService.systemErrorMessage = mes
    }
    this.load = false;
    this.rbs.finalScreen();
  }

  public waresOnPallet(pallet): boolean {
    let resp = false;
    for (let ware of pallet.wares) {
      if (ware.code === this._storageService.product.waresCode) {
        resp = true;
      }
    }
    return resp
  }


  public showWares(wares) {
    if (wares !== this.waresToShow) {
      this.waresToShow = wares
    } else {
      this.waresToShow = ''
    }
  }
  public returnBackToTask() {
    this.router.navigate(['task'], {relativeTo: this.route.parent})
  }
  public returnBack() {
    this._location.back();
  }

}
