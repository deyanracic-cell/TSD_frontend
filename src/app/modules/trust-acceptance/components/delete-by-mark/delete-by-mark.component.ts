import { Component, OnInit, ViewChild } from '@angular/core';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { StorageService } from '../../services/storage.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { RestService } from '../../../shared/services/rest.service';
import { DeleteGoodService } from '../../services/delete-good.service';

@Component({
  selector: 'app-delete-by-mark',
  templateUrl: './delete-by-mark.component.html',
  styleUrls: ['./delete-by-mark.component.css']
})
export class DeleteByMarkComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  public load: boolean;
  public goodsCounter: number;

  constructor(private _storageService: StorageService,
              private _router: Router,
              private _route: ActivatedRoute,
              private _location: Location,
              private _barcodeService: BarcodeService,
              private _systemMesService: SystemMessageService,
              private _restService: RestService,
              private _deleteGood: DeleteGoodService
  ) { }

  ngOnInit() {
    if (!this._storageService.product) {
      this._router.navigate(['task'], {relativeTo: this._route.parent})
    } else {
      this.prepareParams()
    }
  }

  private prepareParams() {
    this.goodsCounter = 0;
  }

  public scanBarcode(scan) {
    this.load = true;
    this.rbs.setDownloadScreen();
    this._barcodeService.identifyBarcode(scan['value'])
      .subscribe(
        (res: any) => {
          if (!res.error) {
            this.handleScan(res)
          } else {
            this.finish(res.message)
          }
      }, (err: any) => this.finish(err)
      )
  }

  onScan(value) {
    this.scanBarcode({value})
  }

  private handleScan(res) {
    switch (res['barcodetype']) {
      case 'WARES':
        this.handleWaresIsScanned(res);
        return;
      case 'PALLET':
        this.handlePalletIsScanned(res);
        return;
      case 'MARK':
      case 'MARK_2018':
        this.handleMarkIsScanned(res);
        return;
      default:
        this.finish('Неверный тип штрих-кода');
        return;
    }
  }

  private handlePalletIsScanned(res) {
    this._storageService.palletBarcode = res['barcode'];
    this.success('Паллет отсканирован')
  }

  private handleWaresIsScanned(res) {
    this._storageService.createProduct(res.data);
    if (this._storageService.product.wares_in_list) {
      this.success('Товар успешно сканирован');
    } else {
      this.finish('Товара нет в списке на сканирование')
    }
  }

  private handleMarkIsScanned(res) {
    this._storageService.product.alco_marks = [{mark:res['barcode']}];
    if (!this._storageService.product.compoundAlcohol) {
      this.deleteWares()
    } else {
      this._storageService.product.compound_to_delete_scan(res);
      if (this._storageService.product.all_compound_is_scanned('delete_mark_scanned')) {
        this.deleteWares()
      } else {
        this.success('Отсканирован: ' + res['data']['name'])
      }
    }
  }

  public deleteWares() {
    this.load = true;
    this.rbs.finalScreen();
    let params = {
      'userId': this._restService.auth['id'],
      'waresCode': this._storageService.product.waresCode,
      'alcoMarks': this._storageService.product.compoundAlcohol ? this._storageService.product.compound_marks :
        this._storageService.product.alco_marks,
      'palletBarcode': this._storageService.palletBarcode
    };
    this._deleteGood.delete(params, this._storageService.task.guid)
      .subscribe(
        (res: any) => {
          if (!res.error) {
            if (res['wares'] && res['wares'].length) {
              res['wares'].forEach(x => {
                if (x['waresCode'] === this._storageService.product.waresCode) {
                  this._storageService.product.scanned_amount = x['unitCount']
                }
              });
            }
            this.success('Товар успешно удален с паллеты')
          } else {
           this.finish(res['mes'])
          }
        }, (err: any) => this.finish(err)
      )
  }

  private finish(mes = '') {
    if (mes) {
      this._systemMesService.systemErrorMessage = mes
    }
    this._storageService.product.clear();
    this.load = false;
    this.rbs.finalScreen();
    setTimeout(() => this._systemMesService.clearMessages(), 5000)
  }

   private success(mes = '') {
    if (mes) {
      this._systemMesService.systemSuccessMessage = mes
    }
    this.load = false;
    this.rbs.finalScreen();
    setTimeout(() => this._systemMesService.clearMessages(), 1000)
  }

  public goToTask() {
    this.finish();
    this._router.navigate(['task'], {relativeTo: this._route.parent})
  }

  public returnBack() {
    this.finish();
    this._location.back()
  }

}
