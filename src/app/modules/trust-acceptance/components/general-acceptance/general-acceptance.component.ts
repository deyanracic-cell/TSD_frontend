import {Component, OnInit, ViewChild} from '@angular/core';
import {StorageService} from '../../services/storage.service';
import {ActivatedRoute, Router} from '@angular/router';
import {RequestBlockScreenComponent} from '../../../shared/components/request-block-screen/request-block-screen.component';
import {BarcodeService} from '../../../shared/services/barcode.service';
import {SystemMessageService} from '../../../shared/services/system-message.service';
import {GetProductManufacturingDates} from '../../services/get-dates-manufacturing.service';
import {FormControl, Validators} from '@angular/forms';
import {AreYouSureComponent} from '../../../shared/components/are-you-sure/are-you-sure.component';

import {RestService} from '../../../shared/services/rest.service';

import {AddGoodToTaskService} from '../../services/add-good-to-task.service';
import {DeleteGoodService} from '../../services/delete-good.service';
import {GetDataService} from '../../services/get-data.service';
import {CalcCommonComponent} from '../../../shared/components/calculator/calc-common/calc-common.component';

@Component({
  selector: 'app-general-acceptance',
  templateUrl: './general-acceptance.component.html',
  styleUrls: ['./general-acceptance.component.css']
})
export class GeneralAcceptanceComponent implements OnInit {
  public load: boolean;
  public switcher: boolean = false;
  public product: Object;
  public dates_available: Array<Object>;
  public scan_counter: number = 0;
  private deleter: boolean = false;

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;
  @ViewChild(AreYouSureComponent)
  aus: AreYouSureComponent;

  @ViewChild(CalcCommonComponent)
  commonCalc: CalcCommonComponent;

  public date_form = new FormControl('', [Validators.required]);

  constructor(public _storageService: StorageService,
              private _route: ActivatedRoute,
              private _router: Router,
              private _barcodeService: BarcodeService,
              private _systemMesService: SystemMessageService,
              private _getManufacturingDate: GetProductManufacturingDates,
              private _addGood: AddGoodToTaskService,
              private _restService: RestService,
              private _deleteProduct: DeleteGoodService,
              private _get_data: GetDataService
  ) {
  }

  ngOnInit() {
    if (!this._storageService.product) {
      this._router.navigate(['task'], {relativeTo: this._route.parent})
    } else {
      this.prepareParams()
    }
  }

  private prepareParams() {
    this.start_loading();
    // this._storageService.waresCodes['date'] = '';
    // this._storageService.clearMarks();
    // console.log(this._storageService.pickedGood);
    this.getManufacturingDate(this._storageService.task.guid, this._storageService.product.waresCode)
  }

  private getManufacturingDate(task_guid, wares_code) {
    this._getManufacturingDate.get(task_guid, wares_code).subscribe(
      (res: any) => {
        if (!res.error) {
          // this.dates_available = res['datesOfManufacture'].map(x=>this.humanateDate(x))
          this.dates_available = this.humanateDate(res['datesOfManufacture']);
          this.success();
          if (this.dates_available.length == 1) {
            this.onlyOneDataOfProduct()
          }
        } else {
          this.finish(res.mes)
        }
      }, (err: any) => this.finish(err)
    )
  }

  private onlyOneDataOfProduct() {
    this._storageService.product.manufacture_date = this.dates_available[0]['system_date'];
    this.invokeCalc(this._storageService.product)
  }

  private humanateDate(date) {
    let array = date;
    let _date = [];
    array.forEach(x => {
      let h_date = x.split('T')[0];
      let s_date = x.split('T')[0];
      h_date = h_date.split('-');
      h_date = h_date[2] + '.' + h_date[1] + '.' + h_date[0];
      _date.push({
        'human_date': h_date,
        'system_date': s_date
      })
    });
    return _date
  }

  public switch_switcher() {
    this.switcher = !this.switcher
  }

  public scanBarcode(scan) {
    this.start_loading();
    this._barcodeService.identifyBarcode(scan['value'])
      .subscribe(
        (res: any) => {
          if (!res.error) {
            this.handleScanBarcode(res)
          } else if (res.errorCode === 200) {
            this.aus.open('Создание паллеты', 'Паллета ' + res.barcode + ' не найдена. Вы хотите создать паллету ' +
              'с указанным штрихкодом?', '', 'CreateNewPallet', {palletBarcode: res.barcode})
          } else {
            this.finish(res.mes)
          }
        }, (err: any) => this.finish(err)
      )
  }

  onScan(value) {
    this.scanBarcode({value})
  }

  private handleScanBarcode(res) {
    switch (res['barcodetype']) {
      case 'PALLET':
        this.handlePalletIsScanned(res);
        return;
      case 'WARES':
        this.handleWaresIsScanned(res);
        return;
      default:
        this.finish('Неверный тип штрих-кода')
    }
  }

  public handleAreYouSureComponent(event) {
    switch (event['modificator']) {
      case 'CreateNewPallet':
        if (event['value']) {
          this.createPalletByCode(event['item']['palletBarcode'])
        } else {
          this.finish()
        }
        break;
    }
  }

  private createPalletByCode(pallet) {
    let data = {
      barcode: pallet,
      userId: this._restService.auth['id']
    };
    this._get_data.createNewPallet(data)
      .subscribe(
        (res: any) => {
          if (!res.error) {
            this.handlePalletIsScanned({barcode: res.pallet['barcode']})
          } else {
            this.finish(res.mes)
          }
        }, (err: any) => this.finish(err)
      )
  }

  private handlePalletIsScanned(res) {
    this._storageService.palletBarcode = res['barcode'];
    this.success('Паллет отсканирован')
  }

  private handleWaresIsScanned(res) {
    this._storageService.createProduct(res.data);
    if (this._storageService.product.wares_in_list) {
      if (this._storageService.product['alcohol']) {
        this._router.navigate(['alcohol'], {relativeTo: this._route.parent})
      } else {
        this.waresIsSuccessfullyScanned()
      }
    } else {
      this.finish('Товара нет в списке на сканирование')
    }
  }

  private waresIsSuccessfullyScanned() {
    this.getManufacturingDate(this._storageService.task.guid, this._storageService.product.waresCode);
    this.success('Товар успешно отсканирован')
  }

  public countAmountTOAdd() {
    if (!this.switcher) {
      this.invokeCalc(this._storageService.product)
    } else {
      this.addProduct(1)
    }
  }

  private invokeCalc(wares): void {
    this.commonCalc.showModal(wares, wares.scanned_amount)
  }

  public handleCalcInput(event) {
    this.start_loading();
    if (!this.deleter) {
      let amount_to_add = event.value - this._storageService.product.scanned_amount;
      if (amount_to_add > 0) {
        this.addProduct(amount_to_add)
      } else {
        this.finish('Число должно быть больше отсканированного ранее')
      }
    } else {
      this.deleter = false;
      let amount_to_delete = this._storageService.product.scanned_amount - event.value;
      if (amount_to_delete > 0) {
        this.deleteProduct(amount_to_delete)
      } else {
        this.finish('Нельзя удалить больше товара, чем уже отсканировано')
      }
    }
  }

  private addProduct(amount) {
    let params = {
      'userId': this._restService.auth['id'],
      'palletBarcode': this._storageService.product['pallet_barcode'],
      'waresBarcode': this._storageService.product.waresCode,
      'waresCount': amount,
      'alcoMarks': [],
      'dateOfManufacture': this._storageService.product.manufacture_date,
    };
    this._addGood.post(params, this._storageService.task.guid).subscribe(
      (res: any) => {
        if (!res.error) {
          this.countNewProductAmount(res);
          this.scan_counter += amount;
          this.success('Товар успешно добавлен')
        } else {
          this.finish(res.mes)
        }
      }, (err: any) => this.finish(err)
    )
  }

  private deleteProduct(amount) {
    let params = {
      'userId': this._restService.auth['id'],
      'palletBarcode': this._storageService.product['pallet_barcode'],
      'waresCode': this._storageService.product.waresCode,
      'waresCount': amount,
      'dateOfManufacture': this._storageService.product.manufacture_date,
    };
    this._deleteProduct.delete(params, this._storageService.task.guid)
      .subscribe(
        (res: any) => {
          if (!res.error) {
            this.countNewProductAmount(res);
            this.scan_counter -= amount;
            this.success('Товар успешно удален')
          } else {
            this.finish(res.mes)
          }
        }, (err: any) => this.finish(err)
      )
  }

  private countNewProductAmount(res) {
    for (let ware of res['wares']) {
      if (ware['waresCode'] === this._storageService.product.waresCode) {
        this._storageService.product.scanned_amount = ware['unitCount'];
        break
      }
    }
  }

  private finish(mes = '') {
    if (mes) {
      this._systemMesService.systemErrorMessage = mes
    }
    this.load = false;
    this.rbs.finalScreen();
    this._storageService.product.clear();
    setTimeout(() => this._systemMesService.clearMessages(), 5000)
  }

  private success(mes = '') {
    if (mes) {
      this._systemMesService.systemSuccessMessage = mes
    }
    this.load = false;
    this.rbs.finalScreen();
    setTimeout(() => this._systemMesService.clearMessages(), 2000)
  }

  private start_loading() {
    this.load = true;
    this.rbs.setDownloadScreen();
  }

  public returnBack() {
    this._storageService.product.clear();
    this._router.navigate(['task'], {relativeTo: this._route.parent})
  }

  public delete() {
    this.deleter = true;
    this.invokeCalc(this._storageService.product)
  }
}
