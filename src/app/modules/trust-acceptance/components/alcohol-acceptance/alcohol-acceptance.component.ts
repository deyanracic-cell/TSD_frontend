import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { StorageService } from '../../services/storage.service';
import { ActivatedRoute, Router } from '@angular/router';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { RestService } from '../../../shared/services/rest.service';
import { AddGoodToTaskService } from '../../services/add-good-to-task.service';
import { AreYouSureComponent } from '../../../shared/components/are-you-sure/are-you-sure.component';
import { GetProductManufacturingDates } from '../../services/get-dates-manufacturing.service';
import { GetDataService } from '../../services/get-data.service';

@Component({
  selector: 'app-alcohol-acceptance',
  templateUrl: './alcohol-acceptance.component.html',
  styleUrls: ['./alcohol-acceptance.component.css']
})
export class AlcoholAcceptanceComponent implements OnInit, OnDestroy {
  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  @ViewChild(AreYouSureComponent)
  aus: AreYouSureComponent;

  public load: boolean;
  public taskMessage: string;
  public date_options: Array<string>;

  constructor(private _systemMesService: SystemMessageService,
              public _storageService: StorageService,
              private _router: Router,
              private _route: ActivatedRoute,
              private _barcodeService: BarcodeService,
              private _restService: RestService,
              private _addGood: AddGoodToTaskService,
              private _getManufacturingDate: GetProductManufacturingDates,
              private _get_data: GetDataService
  ) { }

  ngOnInit() {
    if (!this._storageService.product) {
      this._router.navigate(['task'], {relativeTo: this._route.parent})
    }
  }

  public scanBarcode(scan) {
    this.load = true;
    this.rbs.setDownloadScreen();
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

  onScan(barcode) {
    this.scanBarcode({value: barcode})
  }

  private handleScanBarcode(res) {
    switch (res['barcodetype']) {
      case 'PALLET':
        this.handlePalletIsScanned(res);
        break;
      case 'WARES':
        this.handleWaresIsScanned(res);
        break;
      case 'MARK':
        this.handleMarkIsScannedNew(res);
        break;
      case 'MARK_FSM':
      case 'MARK_EM':
        this.handleSerialNumberIsScannedNew(res);
        break;
      case 'MARK_2018':
          this.handleMark2018IsScanned(res);
          break;
      default:
        this.finish('Неверный тип штрих-кода');
        break;
    }
  }

  private handlePalletIsScanned(res) {
    this._storageService.palletBarcode = res['barcode'];
    this.success('Паллет отсканирован')
  }

  private handleWaresIsScanned(res) {
    this._storageService.createProduct(res.data);
    if (this._storageService.product.wares_in_list) {
      if (!this._storageService.product['alcohol']) {
        this._router.navigate(['general'], {relativeTo: this._route.parent})
      }
      this.success('Товар успешно сканирован');
    } else {
      this.finish('Товара нет в списке на сканирование')
    }
  }

  private handleMarkIsScannedNew(res) {
    if (this._storageService.product.current_mark) {
      this.finish('Повторное сканирование марки')
    } else {
      if (this._storageService.product.current_datamatrix) {
        this._storageService.product.current_mark = res['barcode'];
        this._storageService.product.pushMarks();
        // Обычный алкоголь
        if (!this._storageService.product.compoundAlcohol) {
          this.addAlcohol()
          //  Составной алкоголь
        } else if (this._storageService.product.compoundAlcohol) {
          this._storageService.product.add_compound_mark_scan(res);
          this._storageService.product.add_compound_datamatrix_scan({...res, waresCode: res['data']['code']});
          if (this._storageService.product.all_compound_is_scanned()) {
            this.addAlcohol()
          } else {
            this._storageService.product.current_mark = '';
            this._storageService.product.current_datamatrix = '';
            this.success('Марка составного алкоголя отсанирована, отсканируйте ДатаМатрикс');
          }
        }
      } else {
        this.finish('Требуется ДатаМатрикс');
      }
    }
  }

  private handleMarkIsScanned(res) {
    if (this._storageService.product.current_mark) {
        this.finish('Повторное сканирование марки')
    } else {
    // Первое сканирование
      if (this._storageService.product.first_scan) {
        this.alcoholMarkFirstScan(res)
      } else {
        // Не первое сканирование
        // Обычный алкоголь
        if (!this._storageService.product.compoundAlcohol) {
          this._storageService.product.current_mark = res['barcode'];
          this._storageService.product.pushMarks();
          this.addAlcohol()
        //  Составной алкоголь
        } else if (this._storageService.product.compoundAlcohol) {
          this._storageService.product.add_compound_mark_scan(res);
          this.success('Марка составного алкоголя отсанирована, отсканируйте ДатаМатрикс')
        }
      }
    }
  }

  private alcoholMarkFirstScan(res) {
    if (this._storageService.product.current_datamatrix) {
        this._storageService.product.current_mark = res['barcode'];
        this._storageService.product.pushMarks();
        // Если составной алкоголь и отсканированы все товары состава
        // Или Если это просто товар, то добавить в задание
        if ((this._storageService.product.compoundAlcohol && this._storageService.product.all_compound_is_scanned()) ||
          !this._storageService.product.compoundAlcohol) {
          this.addAlcohol()
        //  Если отсканирован состав алкоголя и не все его марки, то добавим его к отсканированным частям
        } else if (this._storageService.product.compoundAlcohol) {
         this._storageService.product.add_first_time_compound_mark_scan(res);
         this._storageService.product.current_mark = '';
         this.success('Отсканирован: ' + res['data']['name'])
        }
      } else if (! this._storageService.product.current_datamatrix) {
        this.finish('Нет даты, отсканируйте ДатаМатрикс')
      }
  }

  private handleMark2018IsScanned(ans): void {
    this._getManufacturingDate.getByMark(this._storageService.task.guid, ans['barcode']).subscribe(
      (res: any) => {
        if (!res['error']) {
          res['data']['name'] = ans['data']['name'];
          res['data']['code'] = ans['data']['code'];
          res['barcode'] = ans['barcode'];
          this._storageService.product.manufacture_date = res.data['dateOfManufacture'].split('T')[0];
          this.handleSerialNumberIsScannedNew(res);
          this.handleMarkIsScannedNew(res);
          /*
          this._storageService.product.message = 'Марка';
          this._storageService.product.current_datamatrix = res['data']['serialNumber'];
          this._storageService.product.current_mark = res['barcode'];
          if (this._storageService.product.compoundAlcohol) {
            if (this._storageService.product.first_scan) {
              this.alcoholMarkFirstScan(res);
              this._storageService.product.part_of_compound_is_scanned(res.data['waresCode'], 'data_matrix_scanned');
            } else {
              this._storageService.product.add_compound_mark_scan(res);
              this.handleSerialNumberIsScanned(res);
            }
          } else {
            this._storageService.product.pushMarks();
            this.addAlcohol()
          }*/
        } else {
          this.finish(res['mes']);
        }
      },
      (err: any) => this.finish(err)
    );
  }

  private handleSerialNumberIsScannedNew(res) {
    if (!this._storageService.product.current_datamatrix) {
      // Первое сканирование
      this._storageService.product.current_datamatrix = res['data']['serialNumber'];
      if (!this._storageService.product.manufacture_date) {
        this.getDateOfManufacturing(res['data']['serialNumber'])
      } else {
        if (this._storageService.product.compoundAlcohol) {}
        this.success('ДатаМатрикс отсканирован');
      }
    } else {
      this.finish('Повторное сканирование ДатаМатрикс')
    }
  }

  private handleSerialNumberIsScanned(res) {
    if (!this._storageService.product.current_datamatrix) {
      // Первое сканирование
      if (this._storageService.product.first_scan) {
        this._storageService.product.current_datamatrix = res['data']['serialNumber'];
        if (!this._storageService.product.manufacture_date) {
          this.getDateOfManufacturing(res['data']['serialNumber'])
        } else {
          this.success('ДатаМатрикс отсканирован')
        }
      } else {
        if (this._storageService.product.current_mark) {
          // Не первое сканирование
          this._storageService.product.current_datamatrix = res['data']['serialNumber'];
          this._storageService.product.pushMarks();
          // this._storageService.product.pushMarks();
          if (this._storageService.product.compoundAlcohol) {
            this._storageService.product.add_compound_datamatrix_scan(res);
            if (this._storageService.product.all_compound_is_scanned()) {
              this.addAlcohol()
            } else {
              this.success('ДатаМатрикс отсканирован')
            }
          } else {
            this.addAlcohol()
          }
        } else {
          this.finish('Сначала отсканируйте марку')
        }
      }
    } else {
      this.finish('Повторное сканирование ДатаМатрикс')
    }
  }

  public handleAreYouSureComponent(event) {
    switch (event['modificator']) {
      case 'confirmGoToRecheck':
        if (event['value']) {
          this.success('Товар успешно сканирован');
        } else {
          this.finish()
        }
        break;
      case 'confirmWareRecheckIsDone':
        if (event['value']) {
          this.returnBack()
        }
        break;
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
    const data = {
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

  private getDateOfManufacturing(data_matrix) {
      this._getManufacturingDate.getByDM(this._storageService.task.guid, data_matrix)
        .subscribe(
          (res: any) => {
            if (!res.error) {
              this._storageService.product.manufacture_date = res.data['dateOfManufacture'].split('T')[0];
              this._storageService.product.message = 'Марка';
              this.success('Дата отсканирована')
            } else {
              this.finish(res.mes);
            }
          },
          (err: any) => {
            this.finish(err);
          }
      )
  }

  private addAlcohol() {
    if (!this._storageService.product.manufacture_date) {
      this.finish('Укажите дату розлива алкоголя')
    } else {
      const marks = this._storageService.product.compoundAlcohol ? this._storageService.product.compound_marks :
        this._storageService.product.alco_marks;
      const params = {
        'userId': this._restService.auth['id'],
        'palletBarcode': this._storageService.product['pallet_barcode'],
        'waresBarcode': this._storageService.product.waresCode,
        'waresCount': 1,
        'alcoMarks': marks,
        'dateOfManufacture': this._storageService.product.manufacture_date,
      };
       // Rechecer всегда обнуляется при добавлении товара и ошибке
      this._addGood.post(params, this._storageService.task.guid)
        .subscribe(
          (res: any) => {
            if (!res.error) {
              for (const ware of res['wares']) {
                if (ware['waresCode'] === this._storageService.product.waresCode) {
                  this._storageService.product.scanned_amount = ware['unitCount'];
                  break
                }
              }
              this._storageService.product.first_scan = false;
              this._storageService.product.clear();
              this.success('Товар успешно добавлен');
            } else if (res.errorCode.toString() === '101') {
              this._systemMesService.systemErrorMessage = 'Требуется сканирование ДатаМатрикса';
              this._storageService.product.message = 'ДатаМатрикс';
              this._storageService.product.data_matrix_required = true;
              this.load = false;
              this.rbs.finalScreen();
            } else {
              if (res.mes.includes('уже была принята')) {
                this.finish('Марка уже отсканирована, отсканируйте другую марку или удалите эту')
              } else {
                this.finish(res.mes);
              }
            }
          },
          (err: any) => this.finish(err))
    }
  }

  public returnBack() {
    this._router.navigate(['task'], {relativeTo: this._route.parent})
  }

  private success(mes = '') {
    if (mes) {
      this._systemMesService.systemSuccessMessage = mes
    }
    this.load = false;
    this.rbs.finalScreen();
    setTimeout(() => this._systemMesService.clearMessages(), 2000)
  }

  public goToDelete() {
    this.finish();
    this._router.navigate(['delete'], {relativeTo: this._route.parent})
  }

  public showPalletsInfo() {
    this.finish();
    this._router.navigate(['pallets'], {relativeTo: this._route.parent})
  }

  private finish(mes = '') {
    if (mes) {
      this._systemMesService.systemErrorMessage = mes
    }
    // this._storageService.clearMarks();
    // this.clearCompoundIsScanned();
    this._storageService.product.clear();
    this.load = false;
    this.rbs.finalScreen();
    // this._storageService.rechecker = false;
    setTimeout(() => this._systemMesService.clearMessages(), 5000)
  }

  ngOnDestroy() {
    this._systemMesService.clearMessages();
    if (this._storageService.product) {
      this._storageService.product.clear();
    }
    //  Make check here and clear storage if user goes out of the app
  }

  public dateIsInserted(event) {
    this._storageService.product.manufacture_date = event
  }

  public openDataPicker() {
    this._storageService.pick_date('Выберите дату производства', '').subscribe(
      (res: any) => {
        this._storageService.product.manufacture_date = res === 'cancel' ? '' : res ? res : ''
      });
  }

}
