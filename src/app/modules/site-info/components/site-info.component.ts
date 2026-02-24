import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { RestService } from '../../shared/services/rest.service';
import { SiteInfoService } from '../../shared/services/site-info.service';
import { AreYouSureModalComponent } from './modal/are-you-sure/are-you-sure.modal.component';
import { EditMpModalComponent } from './modal/edit-mp/edit-mp.modal.component';
import { BarcodeService } from '../../shared/services/barcode.service';
import { Typecodes } from '../../../models/typecodes.model';
import { NewBarcodeTypes } from '../../../models/barcode-types.model';
import { ComponentHandlers, ResponseHandle } from '../../../helpers/handlers';
import { RequestBlockScreenComponent } from '../../shared/components/request-block-screen/request-block-screen.component';

@ComponentHandlers()
@Component({
    selector: 'app-site-info',
    templateUrl: './site-info.component.html',
})
export class SiteInfoComponent implements OnInit {

    @ViewChild(AreYouSureModalComponent)
    areYouSureModalComponent: AreYouSureModalComponent;

    @ViewChild(EditMpModalComponent)
    editMpModalComponent: EditMpModalComponent;

    @ViewChild(RequestBlockScreenComponent)
    rbs: RequestBlockScreenComponent;


    _scope: any;
    private _matrixOfData: Array<any>;
    private _mpInfoStack: any;
    private _barcode: string;
    private _userId: number;
    private tableHeader: string;
    private _pallet: string;
    private _mp: string;
    public findIsNeeded: boolean;
    private data: any;
    public pv: boolean[] = [];
    handleMessage: MessageHandler;

    constructor(
        private _restService: RestService,
        private siteInfoService: SiteInfoService,
        private barcodeService: BarcodeService,
        private router: Router,
        private route: ActivatedRoute
    ) {
        this._userId = _restService.auth.id;
    }

    ngOnInit(): any {
      this.refresh();
      this.initData();
    }

    private initData () {
      let matrix: any;

      matrix = new Map();
      // подготовка данных для отрисовки
      for (let i = 0; i < this._mpInfoStack.data.length; i++) {
        const ind = (parseInt(this._mpInfoStack.data[i].mpNum) / 10).toFixed(0); // индекс массива по десяткам (21 / 10)

        this.pv[i] = false;

        if (!Array.isArray(matrix[ind])) {
          matrix[ind] = [];
        }

        this._mpInfoStack.data[i].printTitle = this._mpInfoStack.activeMp
                                               ? this._mpInfoStack.data[i].mpName.split('-')[2] + '-' + this._mpInfoStack.data[i].mpNum
                                               : this._mpInfoStack.data[i].mpNum;
        // Делаем шорт названия паллет
        for (const p in this._mpInfoStack.data[i]['pallets']) {
        const oName = this._mpInfoStack.data[i]['pallets'][p];
        let nName = ""

        let nNameArray = oName.match(/^([a-zA-z]+)0*(\d+)$/i);

        !nNameArray ? nName = oName : nName = nNameArray[0]

        if (/^pv/i.test(oName)) {
          nName = 'Кор. МХ';
          this.pv[i] = true;
        } // выключение взаимодействия с виртуальной паллетой

        if (/^pfree/i.test(oName)) {
          nName = nName.replace(/0+/i, '');
        }

        this._mpInfoStack.data[i]['pallets'][p] = {'fullName': oName, 'shortName': nName};
      }

        matrix[ind].push(this._mpInfoStack.data[i]);
      }

      // расчет количества колонок
      for (const i in matrix) {
        this._scope.cols = matrix[i].length > this._scope.cols ? matrix[i].length : this._scope.cols;
      }

      if (this._mpInfoStack.data.length) {
        this._scope.tableHeader = this._mpInfoStack.activeMp ? this._mpInfoStack.activeMp : this._mpInfoStack.data[0].mpName;
      }

      this._scope.data = matrix;
      this._scope.dataKeys = Object.keys(this._scope.data).reverse(); // for NgFor

      this._scope.trashbin = {};
      this.rbs.finalScreen();
    }

    // метод забора данных из 1С
    private getMpStackInfo () {
        this.siteInfoService
            .getListMp(this._barcode)
            .subscribe(
              (res: any) => this.handleGetMpStackInfoAnswer(res),
              (err: any) => this.handleMessage(err)
            );
    }

    @ResponseHandle()
    private handleGetMpStackInfoAnswer(ans: Object): void {
      this._mpInfoStack.data = ans['data'];
      this._mpInfoStack.activeMp = ans['activeMpName'];
      this.data = ans['data'];
      this.initData();
    }

    changeOn(event: any) {
      this.refresh();
      this.initData();
      this._barcode = event.value.toUpperCase();
      this.getMpStackInfo();
      this.takeSiteInfo();
    }

    onScan(value) {
      this.changeOn({value})
    }

    private takeSiteInfo(): void {
      this.rbs.setDownloadScreen();
      this.barcodeService
          .identifyBarcode(this._barcode)
          .subscribe(
              (res: any) => this.handleTakeSiteInfoAnswer(res),
              (err: any) => this.handleMessage(err)
          ) ;
    }

    @ResponseHandle()
    private handleTakeSiteInfoAnswer(ans: Object): void {
      if (ans['barcodetype'] === NewBarcodeTypes.site) {
        if (ans['data'].typecode === Typecodes.Series) {
          const obj: any = ans['data'];
          obj.barcode = ans['barcode'];
          this.siteInfoService.site = obj;
          this.router.navigate(['site-in-row'], {relativeTo: this.route.parent});
          this.rbs.finalScreen();
        }
      } else {
          this.handleMessage('Отсканирован неверный тип ШК. Отсканируйте ШК местоположения');
      }
    }

    changeOnAreYouSure(event: any) {
      this.rbs.setDownloadScreen();
      this.siteInfoService
            .movePalletToTrashbin(event['pallet'])
            .subscribe(
                (res: any) => this.handleTrashBin(res),
                (err: any) => this.handleMessage(err)
            );
    }

    @ResponseHandle()
    private handleTrashBin(res: any): void {
      this.getMpStackInfo();
      this.handleMessage('Паллет ' + this._pallet + ' успешно перемещен в корзину', 'success')

    }

    // окно редактирования местоположения
    openEditMpWindow (obj: any) {
      if (!obj['pallets'].some(pallet => /^pv/i.test(pallet['fullName']))) {
        this.editMpModalComponent.open(obj.barcode);
        this._mp = obj['mpName'];
      }
    }

    // отрисовка окна с предупреждением перемещения паллеты в корзину
    private areYouSureModal(pBarcode: string) {
      if (!(/^pv/i).test(pBarcode)) {
        this.areYouSureModalComponent.open(pBarcode);
        this._pallet = pBarcode;
      } else {
        return true;
      }
    }

    pvTest(str: string): boolean {
      return /^pv/i.test(str);
    }

    handleEdit(event: any): void {
      this.rbs.setDownloadScreen();
      this.siteInfoService
          .movePalletToNewMp(event.barcode, event.mpBarcode)
          .subscribe(
              (res: any) => this.handleEditAnswer(res),
              (err: any) => this.handleMessage(err)
          );
    }

    @ResponseHandle()
    private handleEditAnswer(res: any): void {
      this.getMpStackInfo();
      this.handleMessage('Местоположение паллета ' + this._pallet + ' успешно изменено на ' + this._mp, 'success')
    }

    refresh() {
      this._pallet = '';
      this._barcode = '';
      this.findIsNeeded = true;
      this._matrixOfData = [];
      this._mpInfoStack = {
        data: [],
        activeMp: ''
      };
      this._scope = {
        data: [],
        cols: 2,
        dataKeys: []
      };
    }
}
