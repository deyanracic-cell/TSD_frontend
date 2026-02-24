import { Component, OnInit, ViewChild } from '@angular/core';
import { RestService } from "../../../shared/services/rest.service";
import { CalculatorForPieceComponent } from "../../../shared/components/calculator/modal/for-piece/calculator.component";
import { PrintPalletsLabelService } from "../../../shared/services/print-pallets-label.service";
import { RequestBlockScreenComponent } from "../../../shared/components/request-block-screen/request-block-screen.component";
import { SystemMessageService } from "../../../shared/services/system-message.service";
import { LoginService } from "../../../shared/services/login.service";
import { PrintFormat } from '../../../shared/helpers/print-label.enum';

@Component({
  selector: 'app-palletprinting',
  templateUrl: './palletprinting.component.html',
  styleUrls: ['./palletprinting.component.css']
})
export class PalletprintingComponent implements OnInit {
  @ViewChild(CalculatorForPieceComponent)
  calcPiece: CalculatorForPieceComponent;

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  public print_params: Object;
  public params_original = {
    type: '',
    count: 0,
    format: '',
    userId: ''
  };
  public all_fields_set: boolean = false;
  constructor(
    private _restService: RestService,
    private _printPalletsLabel: PrintPalletsLabelService,
    private _systemMesService: SystemMessageService,
    private _loginService: LoginService
  ) { }

  ngOnInit() {
    this.rbs.setDownloadScreen();
    this.print_params = Object.assign({}, this.params_original);
    this.getShopSettings();
  }

  private getShopSettings() {
    this._loginService.getShopSettings()
      .subscribe(
        (res: any) => {
          if (!res.error) {
            this.params_original['type'] = res.shop.id === 'rc' ? 'NA' : 'PFREE';
            this.print_params['type'] = res.shop.id === 'rc' ? 'NA' : 'PFREE';
            this.rbs.finalScreen()
          } else {
            this.finish(res.mes)
          }
        }, (err: any) => this.finish(err)
      )
  }

  public setParam(param, value) {
    this.print_params[param] = value;
    this.checkAllFieldsSet()
  }

  public invokeCalc() {
    this.calcPiece.showWindow('Введите количество', this.print_params['count'], true, 1, 'шт')
  }

  public handleCalcInput(event) {
    this.print_params['count'] = event['value'];
    this.checkAllFieldsSet()
  }

  public checkAllFieldsSet() {
    this.all_fields_set = (this.print_params['type'] && this.print_params['count'] && this.print_params['format']);
  }

  public printPallets() {
    this.rbs.setDownloadScreen();
    if (this.print_params['count'] < 50) {
      this.print_params['userId'] = this._restService.auth['id'];
      (
        this.print_params['format'] === PrintFormat.f60x40 ?
          this._printPalletsLabel.printLabels(<any>this.print_params) :
          this._printPalletsLabel.print(this.print_params)
      ).subscribe(
          (res: any) => {
            if (!res.error) {
              this.finish('', 'Этикетки отпечатаны')
            } else {
              this.finish(res.mes)
            }
          }, (err: any) => this.finish('', 'Запрос на печать этикеток отправлен'))
    } else {
      this.finish('Нельзя печатать более 50 ШК за раз')
    }
  }

  private finish(errMes = '', successMess = '') {
    if (errMes) {
      this._systemMesService.systemErrorMessage = errMes
    } else if (successMess) {
      this._systemMesService.systemSuccessMessage = successMess
    }
    this.print_params = Object.assign({}, this.params_original);
    this.checkAllFieldsSet();
    this.rbs.finalScreen();
  }

}
