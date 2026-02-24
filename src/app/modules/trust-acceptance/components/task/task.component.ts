import { Component, OnInit, ViewChild } from '@angular/core';
import { StorageService } from '../../services/storage.service';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { ActivatedRoute, Router } from '@angular/router';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { GetProductsByTaskService } from '../../services/get-products-by-task.service';
import { ChangeTaskStatusService } from '../../services/change-task-status.service';
import { RestService } from '../../../shared/services/rest.service';
import { DeleteGoodService } from '../../services/delete-good.service';
import { GetPartlyAcceptedListService } from '../../services/get-partly-accepted-list.service';
import { AreYouSureComponent } from '../../../shared/components/are-you-sure/are-you-sure.component';
import { DocumentsService } from "../../../shared/services/documents.service";
import { GetDocumentsService } from '../../services/get-documents.service';
import { dictionary } from '../../../../models/dictionary';
import { GetDataService } from "../../services/get-data.service";
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';

@Component({
  selector: 'app-task',
  templateUrl: './task.component.html',
  styleUrls: ['./task.component.css']
})
export class TaskComponent implements OnInit {

  @ViewChild(AreYouSureComponent)
  aus: AreYouSureComponent;

  public load: boolean;
  public showGoodsList: boolean;
  public placeHolder: string;
  public showGoodInfo: number;
  public recheck: boolean;
  private clearCache = true;
  private documentsToClose: Array<Object>;
  private documentToCloseNumber: number;

  constructor(public _storageService: StorageService,
              private _systemMesService: SystemMessageService,
              private router: Router,
              private route: ActivatedRoute,
              private _barcodeService: BarcodeService,
              private _getProductsByTask: GetProductsByTaskService,
              private _changeTaskStatus: ChangeTaskStatusService,
              private _restService: RestService,
              private _deleteGood: DeleteGoodService,
              private _getPartlyAcceptedListService: GetPartlyAcceptedListService,
              private _getDocumentsService: GetDocumentsService,
              private _get_data: GetDataService,
              private rbs: RequestBlockScreenService,
  ) { }

  ngOnInit() {
    if (!this._storageService.task) {
      this.clearCache = false;
      this.router.navigate(['active'], {relativeTo: this.route.parent})
    } else {
      this.prepareParams()
    }
  }

  private prepareParams() {
    this.load = true;
    this.rbs.setDownloadScreen();
    this.showGoodInfo = null;
    this.showGoodsList = true;
    this.recheck = false;
    this._storageService.createProduct();
    this.placeHolder = this.definePlaceholder();
    this.documentToCloseNumber = 0;
    this.getGoodsByTaskGuid();
  }

  private definePlaceholder():string {
    return this._storageService.palletBarcode ? 'ШК товара' : 'ШК паллета';
  }

  private getGoodsByTaskGuid() {
    this._getProductsByTask.get(this._storageService.task['guid'])
      .subscribe(
        (res: any) => {
          if (!res.error) {
            // this._storageService.rechecker = false;
            this._storageService.task.products_to_scan = res['wares'];
            // this._storageService.goodsToScan = res['wares'];
            this.finish()
          } else {
            this.finish(res.message)
          }
        }, (err: any) => this.finish(err)
      )
  }

  scanBarcode(scan) {
    this.load = true;
    this.rbs.setDownloadScreen();
    this._barcodeService.identifyBarcode(scan['value'])
      .subscribe(
        (res: any) => {
          if (!res.error) {
            this.handleScanBarcode(res)
          } else if (res.errorCode === 200) {
            this.rbs.finalScreen();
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
      case 'WARES':
        this.handleWaresIsScanned(res);
        return;
      case 'PALLET':
        this.handlePalletIsScanned(res);
        return;
      default:
        this.finish('Неверный тип ШК')
    }
  }

  private handlePalletIsScanned(res) {
    this._storageService.palletBarcode = res.barcode;
    this.placeHolder = this.definePlaceholder();
    this.success('ШК паллета отсканирован');
  }

  private success(mes = '') {
    if (mes) {
      this._systemMesService.systemSuccessMessage = mes
    }
    this.load = false;
    this.rbs.finalScreen();
    setTimeout(() => this._systemMesService.clearMessages(), 2000)
  }

  private handleWaresIsScanned(res) {
    this._storageService.createProduct(res['data']);
    if (this._storageService.palletBarcode) {
      if (this._storageService.product.wares_in_list) {
        this.manageBarcode()
      } else {
        this.finish('Товара нет в списке на сканирование')
      }
    } else {
      this.finish('Отсканируйте ШК паллета')
    }
  }

  private manageBarcode() {
    this.clearCache = false;
    if (this._storageService.product['alcohol']) {
      this.router.navigate(['alcohol'], {relativeTo: this.route.parent})
    } else if (!this._storageService.product['alcohol']) {
      this.router.navigate(['general'], {relativeTo: this.route.parent})
    }
  }

  public changeTaskStatus(status, task='') {
    this.load = true;
    this.rbs.setDownloadScreen();
    let task_to_change = task ? task : this._storageService.task['guid'];
    let params = {
      'status': status
    };
    this._changeTaskStatus.put(params, task_to_change)
      .subscribe(
        (res: any) => {
          if (!res.error) {
            this._storageService.task.status = res.status;
            if (this._storageService.task.status === 'SUSPENDED' || this._storageService.task.status === 'DONE') {
              this.clearCache = true;
              this.router.navigate(['active'], {relativeTo: this.route.parent})
            } else if (this._storageService.task.status === 'PERFORMED') {
              this.success('Задание активно')
            }
          } else {
            this.finish(res.mes)
          }
        }, (err: any) => this.finish(err))
  }

  public tryToCloseTask(status) {
    this.load = true;
    this.rbs.setDownloadScreen();
    this._getPartlyAcceptedListService.get(this._storageService.task['guid'])
      .subscribe(
        (res: any) => {
          if (!res.error) {
            if (res.wares && res.wares.length > 0) {
              this.finish();
              this.aus.open('', 'Внимание, есть расхождения по текущему заданию, вы уверенны, что хотите закончить задание?', '', 'confirmRecheck')
            } else {
              this.getDocumentsToClose();
            }
          } else {
            this.finish(res.mes)
          }
        }, (err: any) => this.finish(err)
      )
  }

  private getDocumentsToClose() {
    this.load = true;
    this.rbs.setDownloadScreen();
    this._getDocumentsService.getClose(this._storageService.task['guid'])
      .subscribe(
        (res: any) => {
          if (!res.error) {
            this.documentsToClose = res['docs'];
            this.handleDocumentsToCloseList();
          } else {
            this.finish(res.mes)
          }
        }, (err: any) => this.finish(err)
      )
  }

  private handleDocumentsToCloseList() {
    this.rbs.finalScreen();
    if (this.documentsToClose.length > this.documentToCloseNumber) {
      this.aus._showWindow = true;
      let documentType = this.documentsToClose[this.documentToCloseNumber]['type'].toLowerCase();
      documentType = dictionary[documentType];
      this.aus.open('Закрытие документа типа: ' + documentType ,
        'Вы единственный пользователь, который обрабаывает документ ' +
        this.documentsToClose[this.documentToCloseNumber]['nameForUser'] + '. Вы хотите закрыть документ?',
        '', 'ConfirmToCloseTask', this.documentsToClose[this.documentToCloseNumber])
    } else {
      // this.checkIfTasksAreLoaded('DONE');
      this.changeTaskStatus('DONE')
    }
  }

  public handleAreYouSureComponent(event: Object) {
    switch (event['modificator']) {
      case 'confirmRecheck':
        if (event['value']) {
        this.getDocumentsToClose();
        // this.areYouSurePrintRashozhdenie();
        } else {
          this.finish();
        }
        break;
      case 'deleteItem':
        if (event['value']) {
          this.deleteGood(event['item'])
        }
        break;
      case 'ConfirmToCloseTask':
        this.closeDocument(event['item'], event['value']);
        break;
      case 'printDifferences':
        if (event['value']) {
          this.printDifferences(event['item'])
        } else {
          this.getDocumentsToClose()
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

  private areYouSurePrintRashozhdenie(document) {
    this.aus.open('Печать расхождения', 'Напечатать список расхождений по текущему заданию?', '', 'printDifferences', document)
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

  private printDifferences(document) {
    this._get_data.printDifferences(document['guid'])
      .subscribe(
        (res: any) => {
          if (res.error) {
            this.finish(res.mes)
          }
        }, (err: any) => this.finish(err)
      );
    this.getDocumentsToClose()
  }

  areYouSureToDelete(item) {
    this.aus.open('', 'Вы уверенны, что хотите полностью удалить позицию ' + item['waresName'], '', 'deleteItem', item)
  }

  public deleteGood(good, goToRecheck = false) {
    this.load = true;
    this.rbs.setDownloadScreen();
    let params = {
      'userId': this._restService.auth['id'],
      'waresCode': good['waresCode']
    };
    this._deleteGood.delete(params, this._storageService.task.guid)
      .subscribe(
        (res: any) => {
          if (!res.error) {
            if (!goToRecheck) {
              this.getGoodsByTaskGuid();
            } else {
              this.manageBarcode()
            }
          } else {
           this.finish(res['mes'])
          }
        }, (err: any) => this.finish(err)
      )
  }

  private closeDocument(document, del=true) {
    if (del) {
      this._getDocumentsService.change(document, {'status': 'DONE'})
        .subscribe(
          (res: any) => {
            this.documentToCloseNumber++;
            if (!res.error) {
              // this.handleDocumentsToCloseList();
              this.areYouSurePrintRashozhdenie(document)
            } else {
              this.finish(res.mes)
            }
          }, (err: any) => {
            this.documentToCloseNumber++;
            this.finish(err)
          }
        )
    } else {
      this.documentToCloseNumber++;
      // Временное решение
      this.areYouSurePrintRashozhdenie(document)
      // this.handleDocumentsToCloseList()
    }
  }

  private finish(mes = '') {
    if (mes) {
      this._systemMesService.systemErrorMessage = mes
    }
    this.load = false;
    this.rbs.finalScreen();
  }

  public showGoods() {
    this.showGoodsList = !this.showGoodsList
  }
  public showInfo(ind) {
    if (this.showGoodInfo === ind) {
      this.showGoodInfo = null
    } else {
      this.showGoodInfo = ind;
    }
  }
  public showPalletsInfo(item) {
    // this._storageService.pickedGood = item;
    this.clearCache = false;
    this.router.navigate(['pallets'], {relativeTo: this.route.parent})
  }
  public goToPalletsList () {
    this.clearCache = false;
    this.router.navigate(['pallets'], {relativeTo: this.route.parent})
  }

  public goToMarksNotExepted() {
    this.clearCache = false;
    this.router.navigate(['notacepted'], {relativeTo: this.route.parent})
  }

  ngOnDestroy() {
    this._systemMesService.clearMessages();
    if (this.clearCache) {
      localStorage.clear()
    }
    //  Make check here and clear storage if user goes out of the app
  }

  public returnToSuspendedtaskPicking() {
    this.router.navigate(['active'], {relativeTo: this.route.parent})
  }

  public openTestPickDate() {
    this._storageService.pick_date('Выберите дату', '').subscribe((res:any)=>{})
  }
}
