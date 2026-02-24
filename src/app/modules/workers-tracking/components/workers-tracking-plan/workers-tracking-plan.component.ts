import { Component, ViewChild, OnInit } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { RestService } from "../../../shared/services/rest.service";
import { PlanModalComponent } from "./modal/plan-modal";
import { ConfModalComponent } from "./modal/conf-modal";
import { DirectionsService } from "../../services/directions.service";
import {Direction, Employee} from "../../interfaces/workers-api.interface";
import {forkJoin} from "rxjs/observable/forkJoin";
import {HttpService} from "../../services/http.service";
import {CombinedResponseInterface, IParttime, ISelectionParttime} from "../../interfaces/workers-parttime-api.interface";
import {
  IWorkersTrackingOutsourcingEmployee,
  IWorkersTrackingOutsourcingEmployeeItem
} from "../../interfaces/workers-tracking-outsourcing.interface";
import {HourBankOutsourcing} from "../../interfaces/workers-bank.interface";

@Component({
  selector: "app-workers-tracking-table",
  templateUrl: "./workers-tracking-plan.component.html",
})
export class WorkersTrackingPlanComponent implements OnInit {
  @ViewChild(PlanModalComponent)
  planModalComponent: PlanModalComponent;

  @ViewChild(ConfModalComponent)
  confModalComponent: ConfModalComponent;

  _errorMsg: any;
  _tableData: Employee[];
  _tableDataOutsourcing: Employee[];
  _tableDataPartTime: Employee[];
  _mainSrtream: string;
  _tubNum = 1; // убрать
  active: number;

  public ngOnInit(): void {
    if (this._directionsService.streamCode) {
      this._errorMsg = "";
      this.tableSet();
      this.active = 1;
    } else {
      this.openDirectionsList();
    }
  }

  constructor(
    private _restService: RestService,
    public _directionsService: DirectionsService,
    private _router: Router,
    private route: ActivatedRoute,
    private httpService: HttpService,
  ) {}

  setTabNum(num: number) {
    this._tubNum = num;
  }

  private tableSet() {
    this._errorMsg = "";
    const day = new Date();
    const dd: any = day.getDate();
    const mm: any = day.getMonth() + 1; // January is 0!
    const yyyy = day.getFullYear();
    let today: any;

    today = yyyy + (mm < 10 ? "0" : "") + mm + (dd < 10 ? "0" : "") + dd;
    let todayDifFormat = (dd.toString().length === 1 ? '0' + dd : dd) + '.' + (mm.toString().length === 1 ? '0' + mm : mm) + '.' + yyyy;

    const params: any = {
      userId: this._restService.auth.id,
      day: today.replace(/\-/gi, ""), // !!!
      directions: this._directionsService.streamCode,
    };
    forkJoin({
      mainEmployess: this.httpService.getMainEmployess(this._restService.auth.id, params.day, params.directions, params),
      employessOutsourcing: this.httpService.getEmployessOutsourcing(params.directions),
      employessPartTime: this.httpService.getEmployessParttime(todayDifFormat, this._directionsService.streamID)
    }).subscribe({
      next: (combinedResponse: CombinedResponseInterface & {
        employessOutsourcing: { data: IWorkersTrackingOutsourcingEmployee[], bank: HourBankOutsourcing[], noRestrict: boolean }
      }): void => {
        this.tableSetRequestHandler(combinedResponse.mainEmployess)
        this.tableSetRequestOutsourcing(combinedResponse.employessOutsourcing.data)
        this.tableSetRequestPartTime(combinedResponse.employessPartTime)
      }
    })
  }

  private tableSetRequestPartTime(response: ISelectionParttime): void {
    this._tableDataPartTime = [];
    if (!response.error) {
      response.sidejobs.forEach((employee: IParttime) => {
        const employeeOut: Employee = {
          Code: employee.DivisionID,
          Name: employee.Name,
          FullName: '',
          Female: false,
          Period: '',
          PresenceView: '',
          Presence: employee.WorkHours || 0,
          Overwork: 0,
          Night: 0,
          TimeSkud: 0,
          TimeStart: employee.TimeStart.substr(11, 2),
          TimeEnd: employee.TimeEnd.substr(11, 2),
          verifDay: false,
          verifNight: false,
          ExtraWork: false,
          Position: employee.Position,
          Proxy: '',
          Zones: [],
          lunchTime: 0
        };
        this._tableDataPartTime.push(employeeOut)
      })
    }
  }

  private tableSetRequestOutsourcing(response: IWorkersTrackingOutsourcingEmployee[]): void {
    this._tableDataOutsourcing = [];
    if (response.length !== 0) {
      response.forEach((employee: IWorkersTrackingOutsourcingEmployee) => {
        employee.data.forEach((data: IWorkersTrackingOutsourcingEmployeeItem) => {
          // Создаем объект employeeOut и заполняем его необходимыми полями
          const employeeOut: Employee = {
            Code: employee.nameGuid,
            Name: employee.name,
            FullName: '',
            Female: false,
            Period: '',
            PresenceView: '',
            Presence: data.presence || 0,
            Overwork: 0,
            Night: data.presenceNight || 0,
            TimeSkud: 0,
            TimeStart: data.timeStart.getHours().toString().padStart(2, '0'),
            TimeEnd: data.timeEnd.getHours() > 4 ? (data.timeEnd.getHours() + 1).toString().padStart(2, '0')
              : data.timeEnd.getHours().toString().padStart(2, '0'),
            verifDay: data.verifWork > 0,
            verifNight: data.nightTime,
            ExtraWork: false,
            Position: data.typeWork,
            Proxy: '',
            Zones: [],
            lunchTime: 0
          };
          this._tableDataOutsourcing.push(employeeOut);
        });
      });
    }
  }

  private tableSetRequestHandler(response: Direction): void {
    this._restService.isRequestDone = true;
    if (!response.error) {
      this._tableData = response.data;
      this._tableData.forEach(function (item: any) {
        item.TimeStart = item.TimeStart.substr(11, 2);
        item.TimeEnd = item.TimeEnd.substr(11, 2);
      });
      this._mainSrtream = response.mainstream;
    }
  }

  toggle(numb: number) {
    // переключает активную вкладку
    this.active = numb;
  }

  openConfWindow(x: any): void {
    if (this._directionsService.streamEdit) {
      this.confModalComponent.open(x);
    }
  }

  openPlanWindow(x: any): void {
    this.planModalComponent.open(x);
  }

  openDirectionsList(): void {
    this._router.navigate(["employees"], { relativeTo: this.route.root });
  }

  changeOn(event: any): void {
    // обновляем данные в таблице согласно выставленых значений
    if (event.hasOwnProperty("isForType") === true) {
      this._tableData.forEach(function (item: any) {
        if (item.Code === event.value) {
          item.PresenceView = event.type;
          item.Presence = event.presence;
          item.TimeStart = event.startTime;
          item.TimeEnd = event.endTime;
          item.Night = event.presence;
        }
      });
    }
  }
}
