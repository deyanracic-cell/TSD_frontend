import { Component , ViewChild, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { RestService } from '../../../shared/services/rest.service';
import { PlanModalComponent } from './modal/plan-modal';
import { ConfModalComponent } from './modal/conf-modal';
import { UrlModels } from '../../../../models/urls.model';
import { DirectionsService } from '../../services/directions.service';

@Component({
    selector: 'app-workers-tracking-table',
    templateUrl: './workers-tracking-plan.component.html',
})
export class WorkersTrackingPlanComponent implements OnInit {

    @ViewChild(PlanModalComponent)
    planModalComponent: PlanModalComponent;

    @ViewChild(ConfModalComponent)
    confModalComponent: ConfModalComponent;

    _errorMsg:    any;
    _tableData:   any;
    _mainSrtream: any;
    _tubNum = 1;  // убрать
    active: any;

    public ngOnInit(): void {
        this._errorMsg = '';
        this.tableSet();
        this.active = {
          li1: 'active',
          li2: '',
          li3: ''
        };
    }

    constructor(
        private _restService: RestService,
        public _directionsService: DirectionsService,
        private _router: Router,
        private route: ActivatedRoute
    ) {}

    setTabNum(num: number) {
        this._tubNum = num;
    };

    private tableSet() {
        this._errorMsg = '';
        const day = new Date();
        const dd: any = day.getDate();
        const mm: any = day.getMonth() + 1; // January is 0!
        const yyyy = day.getFullYear();
        let today: any;

        today = yyyy + (mm < 10 ? '0' : '') + mm + (dd < 10 ? '0' : '') + dd;

        const params: any = {
            userId: this._restService.auth.id,
            day: today.replace(/\-/ig, ''), // !!!
            directions: this._directionsService.streamCode
        };

        this._restService
            .get(
                UrlModels.apiTrackingTable1c
                         .replace('{user_id}', this._restService.auth.id)
                         .replace('{day}', params.day)
                         .replace('{directions}', params.directions),

                params )
            .subscribe(
                (res: any) => this.tableSetRequestHandler(res),
                (err: any) => this._errorMsg = err
            );
    }

    private tableSetRequestHandler(response: any): void {
        this._restService.isRequestDone = true;
        this._tableData = response.data;
        this._tableData
            .forEach(
                function(item: any) {
                    item.TimeStart = item.TimeStart.substr(11, 2);
                    item.TimeEnd = item.TimeEnd.substr(11, 2);
                }
            );
        this._mainSrtream = response.mainstream;
    }

    toggle(numb: number) {  // переключает активную вкладку
      if (numb === 1) {
          this.active = {
          li1: 'active',
          li2: '',
          li3: ''
          };
      } else if (numb === 2) {
          this.active = {
          li1: '',
          li2: 'active',
          li3: ''
          };
      } else if (numb === 3) {
          this.active = {
          li1: '',
          li2: '',
          li3: 'active'
          };
        }
    }

    openConfWindow(x: any): void {
      if (this._directionsService.streamEdit) {
        this.confModalComponent.open(x);
      }
    }

    openPlanWindow(x: any): void {
        this.planModalComponent.open(x);
    }

    openDirectionsList (): void {
      this._router.navigate(['employeesold'], { relativeTo: this.route.root});
    }

    changeOn(event: any): void {
    // обновляем данные в таблице согласно выставленых значений
        if (event.hasOwnProperty('isForType') === true) {
            this._tableData
                .forEach(
                    function (item: any) {
                        if (item.Code === event.value) {
                            item.PresenceView = event.type;
                            item.Presence = event.presence;
                            item.TimeStart = event.startTime;
                            item.TimeEnd = event.endTime;
                            item.Night = event.presence;
                        }
                    }
                );
        }
    }
}
