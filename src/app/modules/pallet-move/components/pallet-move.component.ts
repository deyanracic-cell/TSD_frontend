import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { PalletMoveService } from '../services/pallet-move.service';
import { NewBarcodeTypes } from '../../../models/barcode-types.model';
import { PalletService } from '../../shared/services/pallet.service';
import { SiteInfoService } from '../../shared/services/site-info.service';
import { Typecodes } from '../../../models/typecodes.model';
import { RequestBlockScreenComponent } from '../../shared/components/request-block-screen/request-block-screen.component';
import {GetTasksDataService} from "../../shared/services/get_tasks_data.service";
import {RestService} from "../../shared/services/rest.service";
import {SystemMessageService} from "../../shared/services/system-message.service";
import { Subscription, timer } from 'rxjs';
import { switchMap } from 'rxjs/operators';
// import addMatchers = jasmine.addMatchers;

@Component({
    selector: 'pallet-move',
    templateUrl: './pallet-move.component.html',
})
export class PalletMoveComponent implements OnInit, OnDestroy {

    @ViewChild(RequestBlockScreenComponent)
    rbs: RequestBlockScreenComponent;

    private isMobileBrowser: boolean;
    header: string;
    private findIsNeeded: boolean;

    private _isPalletBarcodeState: boolean;
    _pallet: any;
    _palletInfoVisible: boolean;
    _palletInfoViewState: boolean;

    _headerAlerts: any;

    // данные для вилки выбора действия со штрихкодами
    private _currentBarcode: any;
    private _prevBarcode: any;
    private _buffer: any;

    private _tempBuffer: any;
    private _extTempBuffer: any;

    private _site: any;
    public pallet_moving_tasks: Object;
    public object_keys = Object.keys;
    public load: boolean;
    public chosenPalletFromActive: Object = null;
    private action_code: string = null;
    private mh: any;
    private subscription: Subscription;

    constructor(
        private _palletMoveResource: PalletMoveService,
        private palletService: PalletService,
        private siteService: SiteInfoService,
        private palletMoveService: PalletMoveService,
        private router: Router,
        private route: ActivatedRoute,
        private _get_tasks_data: GetTasksDataService,
        private _rest_service: RestService,
        private _system_mes_service: SystemMessageService
    ) {}

    private handleError(err_msg = '', success_msg=''): void {
      if (err_msg) this._system_mes_service.systemErrorMessage = err_msg;
      if (success_msg) this._system_mes_service.systemSuccessMessage = success_msg;
      if (err_msg) {
        this.chosenPalletFromActive = null;
        // this.action_code = null;
      }
      this.rbs.finalScreen();
      this.load = false;
    }

    public ngOnInit(): void {
        this.subscription = new Subscription();
        this.load = true;
        this.rbs.setDownloadScreen();
        this.getTasksData();
        this.subscription.add(
          timer(30000, 30000)
            .subscribe(() => this.getTasksData())
        );
        this.isMobileBrowser = false;
        this.header = 'Отсканируйте ШК паллеты';
        this.findIsNeeded = true;
        this._pallet = 0;

        this._isPalletBarcodeState = true;

        this._palletInfoVisible = false;
        this._palletInfoViewState = false;

        this._headerAlerts = {
          errorMsg: '',
          successMsg: ''
        };
        this._currentBarcode = {};
        this._prevBarcode = {};
        this._buffer = {};

        if (this._palletMoveResource.pallet !== 0 && this._palletMoveResource.pallet !== undefined) {
          this.getPalletInfo(this._palletMoveResource.pallet.barcode);
        } else {
          this._pallet = {
            'barcode': ''
          };
        }
    }

    private getTasksData() {
      this._get_tasks_data.get(this._rest_service.auth['id'], ['palletLifting', 'palletRemoving'])
        .subscribe(
          (res: any) => {
            if (!res.error) {
              this.separateTasksByPlaces(res)
            } else {
              this.handleError(res.mes)
            }
          }, (err: any) => this.handleError(err)
        )
    }

    private separateTasksByPlaces(res) {
      this.pallet_moving_tasks = {};
      const pallet_moving_types = ['PALLETLIFTING', 'PALLETREMOVING'];
      for (let type of pallet_moving_types) {
        if (res[type] !== null && res[type]['tasks'] && res[type]['tasks'].length > 0) {
          const task_type = type === 'PALLETLIFTING' ? 'Поднятие' : 'Спуск';
          res[type]['tasks'].forEach(task => {
            task['type'] = task_type;
            let site = task['site'];
            const split_site = task['site'].split('-');
            if (split_site.length > 1) {
              task['element'] = split_site[2];
              task['place'] = split_site[3];
              site = split_site[0] + '-' + split_site[1]
            }
            if (!this.pallet_moving_tasks[task['siteBarcode']]) {
              this.pallet_moving_tasks[task['siteBarcode']] = {
                site: site,
                siteBarcode: task['siteBarcode'],
                tasks: [task]
              }
            } else {
              this.pallet_moving_tasks[task['siteBarcode']]['tasks'].push(task)
            }
          })
        }

      }
      this.rbs.finalScreen();
      this.load = false;
    }

    public ngOnDestroy(): void {
        this.subscription.unsubscribe();
        this._currentBarcode = {
            barcode: '',
            type: ''
        };
        this._prevBarcode = {
            barcode: '',
            type: ''
        };
    }

    changeOn(event: any): void {
        this.rbs.setDownloadScreen();
        this.handleBarcodeInput(event.value);
    }

    onScan(value) {
      this.changeOn({value});
    }

    private handleBarcodeInput(value: string): void {
        this.getBarcodeInfo(value);
    }

    private getBarcodeInfo(barcode: string) {
        this.clearHeaderAlerts();

        this._palletMoveResource
            .getBarcodeInfo(barcode)
            .subscribe(
                (res: any) => this.handleGetBarcodeInfoAnswer(res),
                (err: any) => this.handleError(err)
            );
    }

    private handleGetBarcodeInfoAnswer(ans: Object): void {
        this.mh = ans;
        if (ans['error']) {
            this.rbs.finalScreen();
            this._headerAlerts.errorMsg = ans['mes'];
        } else { // если штрихкод без ошибок
            if (ans['barcodetype'] === NewBarcodeTypes.pallet) { // типа паллета
                this.chosenPalletFromActive = this.checkIfPalletHasTask(ans['barcode']);
                console.log(this.chosenPalletFromActive);
                console.log(this.pallet_moving_tasks);
                this._tempBuffer = ans['data'];
                this._extTempBuffer = ans['site'];
                // if (this._pallet.error === false) {
                //     if (ans['site'].typecode === Typecodes.Series) {
                //         this.movePalletToRow(this._pallet, ans); // двигаем на мп с типом ряд
                //     }
                // } else {

                // }
                this.getPalletInfo(ans['barcode']); // заполняем инфу
            } else if (ans['barcodetype'] === NewBarcodeTypes.site) { // при мп
                this._site = ans;
                if (this._pallet.error === false) { // и E паллета до этого
                    if (ans['data'].typecode === Typecodes.Series) {
                        this.movePalletToRow(this._pallet, ans); // двигаем на мп с типом ряд
                    } else {
                        if (this.chosenPalletFromActive) {
                          // Перемещение паллет на место хранения с заданием
                          this.changePalletMovingTaskStatus(this.chosenPalletFromActive['guid'], ans['barcode'], null)

                        } else {
                          // Перемещение паллет на место хранения без задания
                          this.movePallet(this._pallet['barcode'], ans['barcode'], null)
                        }
                        // this.movePallet(this._pallet, ans['barcode']); // двигаем его на новое мп
                    }
                } else { // если паллеты нет, то ругаемся
                    this.handleError('Это штрихкод местоположения! Сначала нужен штрихкод паллеты.');
                }
            } else if (ans['barcodetype'] === 'ACTION') { // или спускаем вниз, если действие (ACT)
              // this.action_code = ans['barcode'];
                if (this._pallet.error === false) { // и E паллета до этого
                    if (ans['data'].typecode === Typecodes.Site) {
                      this.movePalletToRowInSite(this._pallet.barcode, ans['barcode'], 1);
                    // }
                    } else {
                      if (this.chosenPalletFromActive) {
                        this.changePalletMovingTaskStatus(this.chosenPalletFromActive['guid'], '', ans['barcode'])
                      } else {
                        this.movePallet(this._pallet.barcode,'', ans['barcode']);
                      }
                    }
                } else { // если паллеты нет, то ругаемся
                    this.rbs.finalScreen();
                    this._headerAlerts.errorMsg = 'Штрихкод действия вводится только ПОСЛЕ штрихкода паллеты.';
                }
            } else {
                this.rbs.finalScreen();
                this._headerAlerts.errorMsg = 'Неверный тип штрихкода!';
            }
        }
    }

    private checkIfPalletHasTask(barcode): Object {
      let resp = null;
      if (this.pallet_moving_tasks) {
        loop1:
        for (let site of Object.keys(this.pallet_moving_tasks)) {
          for (let ind = 0; ind < this.pallet_moving_tasks[site]['tasks'].length; ind ++) {
            if (this.pallet_moving_tasks[site]['tasks'][ind]['object'] === barcode) {
              resp = this.pallet_moving_tasks[site]['tasks'][ind];
              break loop1
            }
          }
        }
      }
      return resp;
    }

    private movePalletToRow(pallet: any, site: any): void {
      this.siteService
          .viewPalletsInARow(site.barcode)
          .subscribe(
            (res: any) => this.handleAnswer(pallet, site, res),
            (err: any) => this.handleError(err)
          );
    }

    private handleAnswer(pallet: any, site: any, res: Object): void {
      if (res['error'] === false) {
        if (res['data'].length > 0) {
            this.rbs.finalScreen();
            this._headerAlerts.errorMsg = 'На местоположении уже есть паллеты. Действуйте по схеме паллет-паллет.';
        } else {
            this.movePalletToMpInRow(pallet, site);
        }
      } else {
            this.rbs.finalScreen();
            this._headerAlerts.errorMsg = res['mes'];
      }
    }

    private movePalletToMpInRow(pallet: any, site): void {
      this.palletMoveService
          .movePalletToMpInARow(pallet.barcode, site.barcode, 1)
          .subscribe(
            (res: any) => {
              if (res.error === true) {
                this.ngOnInit();
                this._headerAlerts.successMsg = 'Паллета перемещена на новое МП с позицией 1';
                this._palletInfoVisible = false;
                this._pallet.error = true;
                this._palletMoveResource.pallet = 0;
                this.header = 'Отсканируйте ШК паллеты';
              } else {
                this._headerAlerts.errorMsg = res.mes;
              }
              this.rbs.finalScreen();
            },
            (err: any) => this.handleError(err)
          );
    }

    private movePallet(pallet_barcode, barcodeMp, action_key = null, guid = ''): void {
      let data = {
        palletBarcode: pallet_barcode,
        // barcodeReceiver: barcodeMp,
        userid: this._rest_service.auth['id'],
        down: action_key
      };
      if (barcodeMp) {
        data['barcodeReceiver'] = barcodeMp
      }
      this._palletMoveResource.makePalletMoveTask(data, guid)
        .subscribe(
          (res: any) => {
            if (!res.error) {
              const str = this._palletMoveResource.pallet['ext']['sitename'];
              const shortStr = str.slice(0, 4);
              console.log(shortStr);
              this._pallet = 0;
              this.header = 'Отсканируйте ШК паллеты';
              this._palletInfoVisible = false;
              // this._pallet.error = true;
              this._palletMoveResource.pallet = 0;
              this.action_code = null;
              this.chosenPalletFromActive = null;
              console.log(this.mh);
              if (this.mh['barcodetype'] === 'ACTION') {
                this.handleError('', `Паллет ${pallet_barcode} успешно спущен на МХ: ${shortStr}`);
              } else {
                this.handleError('', `Паллет ${pallet_barcode} успешно перемещен на МХ: ${this.mh['data']['sitename']}`);
              }
              this.getTasksData();
            } else {
              this.handleError(res.mes)
            }
          }, (err: any) => this.handleError(err)
        )
        // this._palletMoveResource
        //     .movePallet(pallet.barcode, barcodeMp)
        //     .subscribe(
        //         (res: any) => {
        //             if (res[0].error === false || res.error === false) {
        //                 this._headerAlerts.successMsg = (res[0].mes ? res[0].mes : 'Паллета успешно перемещена ')
        //                     .substring(0, res[0].mes.length - 1)
        //                     + ' на '
        //                     + this._site.data.sitecode;
        //                 this.header = 'Отсканируйте ШК паллеты';
        //                 this._palletInfoVisible = false;
        //                 this._pallet.error = true;
        //                 this._palletMoveResource.pallet = 0;
        //                 this._pallet = 0;
        //                 this.handleError();
        //             } else {
        //                 // this._headerAlerts.errorMsg = res[0].mes;
        //                 this.handleError(res[0].mes);
        //             }
        //         },
        //         (err: any) => this.handleError(err)
        //     );
    }

    private changePalletMovingTaskStatus(guid, placeBarcode='', action=null) {
      let data = {
        status:"PERFORMED",
        userid: this._rest_service.auth['id']
      };
      this._palletMoveResource.manageTaskStatus(data, guid)
        .subscribe(
          (res: any) => {
            if (!res.error) {
              this.getPalletMovingDocsGuid(guid, placeBarcode, action);
            } else if (res.errorCode === 1) {
              this.getPalletMovingDocsGuid(guid, placeBarcode, action)
            }
            else {
              this.handleError(res.mes)
            }
          }, (err: any) => this.handleError(err)
        )
    }

    private getPalletMovingDocsGuid(guid, placeBarcode='', action=null) {
      this._palletMoveResource.getPalletMovingTaskData(guid)
        .subscribe(
          (res: any) => {
            if (!res.error) {
              this.movePallet(this.chosenPalletFromActive['object'], placeBarcode, action, res['docs'][0]['guid'])
            } else {
              this.handleError(res.mes)
            }
          }, (err: any) => this.handleError(err)
        )
    }

    private movePalletToRowInSite(palletBarcode: string, siteBarcode: string, pos: number): void {
      this.palletService
          .movePalletToRowInSite(palletBarcode, siteBarcode, pos)
          .subscribe(
            (res: any) => this.handleAnswerInMoveToRowInSite(res),
            (err: any) => this.handleError(err)
          );
    }

    private handleAnswerInMoveToRowInSite(answer: any): void {
      if (answer.error === true) {
        this._headerAlerts.errorMsg = answer.mes;
      } else {
        this.ngOnInit();
        this._palletMoveResource.pallet = 0;
        this._pallet = 0;
        this._headerAlerts.successMsg = answer.mes;
        this.handleError();
      }

      this.rbs.finalScreen();
    }

    private getPalletInfo(barcode: string) {
        this._palletMoveResource
            .getPalletInfo(barcode)
            .subscribe(
                (res: any) => this.handlePalletInfoResponse(res),
                (err: any) => this.handleError(err)
            );
    }

    private handlePalletInfoResponse(res: any): void {
        let pallet: any;
        if (res.error === true) {
            this.handleError(res.mes);
        } else if (res.error === false) {
          if ((this._pallet.hasOwnProperty('barcode') && this._pallet.barcode === '') || this._pallet === 0) {
            pallet = res;
            pallet.ext = this._tempBuffer;
            this._palletMoveResource.pallet = pallet;
            this._pallet = res;
            this._palletInfoVisible = true;
            this.header = 'Отсканируйте ШК местоположения или другой паллеты';
            this.rbs.finalScreen();
          } else if (this._pallet !== 0) {
            if (this._extTempBuffer.typecode === Typecodes.Series) {
                pallet = res;
                pallet.ext = this._tempBuffer;
                this._palletMoveResource.neibourPallet = pallet;
                this.router.navigate(['choice'], {relativeTo: this.route.parent});
            } else {
                pallet = res;
                pallet.ext = this._tempBuffer;
                this._palletMoveResource.pallet = pallet;
                this._pallet = res;
                this._palletInfoVisible = true;
                this.header = 'Отсканируйте ШК местоположения или другой паллеты';
                this.rbs.finalScreen();
            }
          }
        }

        if (res.length === 0) {
            this.handleError('На данной паллете нет ни одной товарной позиции');
        }
    }

    // private movePalletDown(barcode: string, action = '') {
    //     this._palletMoveResource
    //         .movePalletDown(barcode)
    //         .subscribe(
    //             (res: any) => this.handlePalletMoveDownRequest(res),
    //             (err: any) => this.handleError(err)
    //         );
    // }

    private handlePalletMoveDownRequest(res: any): void {
        if (res.error === false) {
            this._headerAlerts.successMsg = 'Паллет был спущен';
        } else {
            this._headerAlerts.errorMsg = res.mes;
        }

        this.header = 'Отсканируйте ШК паллеты';
        this.rbs.finalScreen();
    }

    private clearHeaderAlerts(): void {
        this._headerAlerts.errorMsg = '';
        this._headerAlerts.successMsg = '';
    }

    getInfoAboutPallet(): void {
        this._palletInfoViewState = this._palletInfoViewState === false;

        document.getElementById('header').focus();
    }

    private clearBarcode(): void {
        this._isPalletBarcodeState = true;
        this._pallet = {};
        this._palletInfoVisible = false;
    }

    refresh(): void {
      this.ngOnInit();
    }
}
