import { Component, ViewChild, AfterViewInit, OnDestroy, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { RestService } from '../../../shared/services/rest.service';
import { CurrentModalComponent } from './modal/current-modal';
import { UrlModels } from '../../../../models/urls.model';
import { DirectionsService } from '../../services/directions.service';
import { Subject } from 'rxjs/Rx';
import { ZonesService } from '../../services/zones.service';
import { SystemMessageService } from '../../../shared/services/system-message.service';


@Component({
    selector: 'app-workers-tracking-current',
    templateUrl: './workers-tracking-current.component.html',
    providers: [
        ZonesService
    ]
})
export class WorkersTrackingCurrentComponent implements AfterViewInit, OnDestroy, OnInit {

    @ViewChild(CurrentModalComponent)
    currentModalComponent: CurrentModalComponent;

    options: any;
    _errorMsg: any;
    data: any;
    _resTable: any;
    _flagLoading: boolean;
    _maxcnt: number;
    _arrIndex: number;
    private _obs$: Subject<any>;
    private c1Data: any;
    private _joinResult: Array<any> = [];
    private _proxyList: any;
    _d: any;

    public ngOnInit(): void {
      this._maxcnt = 0;
      this._flagLoading = true;
      if (this._directionsService.streamCode) {
        this.calculate();
      } else {
        this._router.navigate(['employeesold'], { relativeTo: this.route.root});
      }
    }

    constructor(
        private _restService: RestService,
        public _directionsService: DirectionsService,
        private _router: Router,
        private route: ActivatedRoute,
        private _zonesService: ZonesService,
        public _systemMesService: SystemMessageService
    ) {

        this._obs$ = <Subject<any>>new Subject();
    }

    public ngOnDestroy(): void {
        try {
            document.getElementsByClassName('nvtooltip xy-tooltip')[0].remove();
        } catch (e) {}
    }

   openDirectionsList (): void {
      this._router.navigate(['employeesold'], { relativeTo: this.route.root});
   }

    ngAfterViewInit() {
    }

    private progressDo() {
        if (this.c1Data.length > this._arrIndex) {
          // запрос в СКУД
          if (this.c1Data[this._arrIndex].Proxy) {
              if ( /^[0-9A-F]{1,8}$/.test(this.c1Data[this._arrIndex].Proxy)) {
                this._restService
                    .get(UrlModels.apiWorkersInfoSkud, {proxies: this.c1Data[this._arrIndex].Proxy})
                    .subscribe(
                        (resSkud: any) => {
                          if (resSkud.data.length > 0) {
                             this.itemToRes(this.c1Data[this._arrIndex], resSkud.data[0]);
                          } else {
                            this.itemNoProxyToRes(this.c1Data[this._arrIndex]);
                          }

                          this._arrIndex = this._arrIndex + 1;
                          this.progressDo();
                        },
                        (error: any) => {
                          this._errorMsg = error;
                          this.itemNoProxyToRes(this.c1Data[this._arrIndex]);
                          this._arrIndex = this._arrIndex + 1;
                          this.progressDo();
                        }
                    );
                } else {
                  this._systemMesService.systemErrorMessage = 'Не верный формат прокси-карты: ' + this.c1Data[this._arrIndex].Name;
                  this._arrIndex += 1;
                  this.progressDo();
                }
            } else {
                this.itemNoProxyToRes(this.c1Data[this._arrIndex]);
                this._arrIndex = this._arrIndex + 1;
                this.progressDo();
            }
        } else {
            this.handleResult(this._joinResult);
            this._flagLoading = false;
        }
    };

    public calculate() {
        const d = new Date();
        this._d = (d.getHours() < 10 ? '0' : '') + d.getHours() + ':' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes();
        this._joinResult = [];
        const params: any = {
          Direction: this._directionsService.streamCode
        };

        // запрос в 1с
        this._restService
            .get(
                UrlModels.apiWorkersInfo1c
                         .replace('{user_id}', this._restService.auth.id),
                          params
            )
            .subscribe(
                (res: any) => {
                    this.c1Data = res.data;
                    if (res.mes) {
                      this._errorMsg = res.mes;
                    } else if (this.c1Data.length === 0) {
                      this._errorMsg = ' нет людей ';
                    } else {
                      this._maxcnt = this.c1Data.length;
                      this._flagLoading = true;
                      this._arrIndex = 0;
                      this.progressDo();
                    }
                },
                (error: any) => this._errorMsg = error
            );
    }


    private handleResult(data: any) {
        let inZone = {};

        data.forEach(
            function(item: any) {
              if(!inZone[item.zone]) {
                inZone[item.zone] = {
                    count : 0,
                    zoneColor: '#00bc8c'
                }
              }

              inZone[item.zone].count++;
              inZone[item.zone].zoneColor = item.zoneColor;
            }
        );

        const arr = Object.keys(inZone)
            .map(
                function (key, index) {
                    const element: any = {};
                    element['key'] = key;
                    element['y'] = inZone[key].count;


                    if (key === 'за территорией') {
                        element['color'] = '#AD1457';
                    } else {
                      if(inZone[key].zoneColor && inZone[key].zoneColor !== 'нет данных') {
                        element['color'] = 'rgb(' + inZone[key].zoneColor + ')';
                      } else {
                        element['color'] = '#00bc8c';
                      }
                    }

                    return element;
                });

        this.toTable('за территорией');
        this.toTable('нет прокси');

        const self = this;
        this.options = {
            chart: {
                type: 'pieChart',
                donut: true,
                height: 360,
                x: function (d: any) {
                    return d.key;
                },
                y: function (d: any) {
                    return d.y;
                },
                color: (function (d: any) {
                    return d.color;
                }),
                showLegend: false,
                legend: {},
                pie: {
                    dispatch: {
                        elementClick: function (t: any, u: any) {
                            self.toTable(t.data.key);
                            const element = document.getElementById('table');
                            element.scrollIntoView(false);
                        }
                    }
                },
                title: this._joinResult.length
            }
        };

        this.data = arr;
    };

    private itemNoProxyToRes(item: any) {
      this._joinResult.push(
        {
          name: item.Name,
          userID: item.Code,
          post: item.Post,
          proxy: item.Proxy,
          TDT: '0',
          zone: item.Proxy ? 'нет данных' : 'нет прокси',
          timeStart: item.TimeStart,
          timeEnd: item.TimeEnd
        }
      )
    };

    private itemToRes(item: any, itemSkud: any) {
      this._joinResult.push(
        {
          name: item.Name,
          fullName: item.FullName,
          userID: item.Code,
          post: item.Post,
          proxy: item.Proxy,
          TDT: itemSkud.TDT,
          zone: this._zonesService.getZoneName(itemSkud.TranCode, itemSkud.TranCtrl),
          zoneColor: this._zonesService.getZoneColor(itemSkud.TranCode, itemSkud.TranCtrl),
          timeStart: item.TimeStart,
          timeEnd: item.TimeEnd
        }
      )
    }

    // отрисовка таблицы
    private toTable(zone: any): void {
        const resByZone: Array<any> = [];
        this._joinResult
            .forEach(
                function (item: any) {
                    const byZone: any = {};

                    if (item.proxy = 0) {
                        byZone['zone'] = 'нет карты';
                        byZone['name'] = item.name;
                    } else if (item.zone === zone) {
                        byZone['userId'] = item.userID;
                        byZone['zone'] = item.zone;
                        byZone['proxy'] = item.proxy;
                        byZone['TDT'] = item.TDT.substr(11);
                        byZone['name'] = item.name;
                        byZone['fullName'] = item.fullName;
                        byZone['timeStart'] = item.timeStart.substr(11, 5);
                        byZone['timeEnd'] = item.timeEnd.substr(11, 5);

                        resByZone.push(byZone);
                    }
                }
            );

        if (resByZone) {
            this._resTable = resByZone
                .sort(
                    function (x, y) {
                        // return new Function('x, y', '' +
                        return (parseInt (x['TDT'], 10) - parseInt (y['TDT'], 10));
                    }
                );
        }
    };

    openModalWindow(x: any): void {
        this.currentModalComponent.openWindow(x);
    }

    changeOn(event: any): void {
        this._joinResult
            .forEach(
                function (item: any) {
                    if (item.userID === event.code) {
                        item.proxy = event.proxy;
                    }
                }
            );

        this.calculate();
    }
}
