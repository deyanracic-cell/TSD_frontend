import {Component, ViewChild, OnInit} from "@angular/core";
import {DateModalParttimeComponent} from "./modal/date/date";
import {WorkersParttimeApiService} from "../../services/workshop-parttime-api.service";
import {IParttime, ISelectionParttime} from "../../interfaces/workers-parttime-api.interface";
import {RequestBlockScreenService} from "app/modules/shared/services/request-block-screen.service";
import {KeyboardModalParttimeComponent} from "../modal/keyboard/keyboard-modal";
import {SystemMessageService} from "app/modules/shared/services/system-message.service";
import {DirectionsService} from "app/modules/workers-tracking/services/directions.service";
import {ActivatedRoute, Router} from "@angular/router";
import {HttpService} from "../../services/http.service";
import {finalize, tap} from "rxjs/operators";
import {HourBankMain} from "../../interfaces/workers-bank.interface";
import {CheckDateService} from "../../services/check-date.service";

@Component({
  selector: "app-workers-parttime-table",
  templateUrl: "./workers-parttime-plan.component.html",
})
export class WorkersParttimePlanComponent implements OnInit {
  @ViewChild(DateModalParttimeComponent)
  dateModalComponent: DateModalParttimeComponent;

  @ViewChild(KeyboardModalParttimeComponent)
  keyboardModalComponent: KeyboardModalParttimeComponent;

  flagErrorRestBank = false
  bankTime: HourBankMain = {
    all: 0,
    rest: 0
  }
  nowTime: Date

  private date: any;
  public dysplayDate: string;

  get pickerDate() {
    return this.dysplayDate
      ? new Date(this.dysplayDate.split(".").reverse().join("-"))
      : new Date();
  }

  public partTimeList: ISelectionParttime;
  public errorMsg = "";
  public visibleEmployeeTable = false;
  public visibleEmptyMessage = false;
  public _edit= true;
  public _errorMsg= false;

  ngOnInit(): void {
    if (this.directionsService.streamID) {
      this.nowTime = new Date();
      const prevDate = new Date(this.nowTime.valueOf() - 24 * 60 * 60 * 1000);
      this.date = this.checkDateService.dateToString(prevDate);
      this.dysplayDate =
        this.date.slice(6, 8) +
        "." +
        this.date.slice(4, 6) +
        "." +
        this.date.slice(0, 4);
      if (this.checkDateService.checkDate(this.nowTime, { day: prevDate.getDate(), month: prevDate.getMonth(), year: prevDate.getFullYear()})) {
        this.getPartTimeList(this.dysplayDate);
      } else {
        this.visibleEmployeeTable = false
        this.sms.systemErrorMessage = this.checkDateService.textErrorCheck
      }
    } else {
      this.sms.systemErrorMessage = 'Отсутствует ID направления';
      this.openDirectionsList();
    }
  }

  constructor(
    private api: WorkersParttimeApiService,
    private rbs: RequestBlockScreenService,
    private sms: SystemMessageService,
    public directionsService: DirectionsService,
    private route: ActivatedRoute,
    private _router: Router,
    private httpService: HttpService,
    private checkDateService : CheckDateService
  ) {}

  public openKeyboardModel(sidejob: IParttime) {
    if (sidejob.TimesheetCreated) {
      this.sms.systemErrorMessage = 'На сотрудника создан табель, редактирование рабочих часов запрещено'
    } else if(sidejob.isTabulating) {
      this.sms.systemErrorMessage = 'Срок табелирования прошел, обратитесь в отдел персонала.'
    } else {
      this.keyboardModalComponent.open(sidejob.Name, sidejob, 'partttime', this.partTimeList.noRestrict, this.dysplayDate);
    }

  }

  openDirectionsList (): void {
    this._router.navigate(['employees'], { relativeTo: this.route.root});
  }

  public inputWorktime(time: any) {
    const [day, month, year] = time.params.date.split('.').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day)); // месяц в JS начинается с 0
    const isoString = date.toISOString();
    const request = {
      guid: time.params.guid,
      date: isoString,
      workhours: time.params.workhours,
      evaluation: time.params.evaluation
    };
    this.rbs.setDownloadScreen();
    this.api.ReflectParttime(request)
      .subscribe((res: any) => {
        if (res.error === false) {
          this.rbs.finalScreen();
          this.getPartTimeList(this.dysplayDate);
        } else {
          this.sms.systemErrorMessage = res.mes;
          this.rbs.finalScreen();
        }
      });
  }

  public changeDate(diff: number): void {
    const date = new Date(
      this.date.substr(0, 4),
      parseInt(this.date.substr(4, 2)) - 1,
      this.date.substr(6, 2)
    );
    date.setDate(date.getDate() + diff);
    this.changeOnDate({
      year: date.getFullYear(),
      month: ("0" + (date.getMonth() + 1)).substr(-2),
      day: ("0" + date.getDate()).substr(-2),
    });
  }

  public changeDateEvent(event: any): void {
    const date = new Date(event.value);
    this.changeOnDate({
      day: ("0" + date.getDate()).substr(-2),
      month: ("0" + (date.getMonth() + 1)).substr(-2),
      year: date.getFullYear(),
    });
  }

  public changeOnDate(event: { day: string; month: string; year: number }): void {
    this.nowTime = new Date();
    const day = Number(event.day)
    const year = event.year ? event.year : this.nowTime.getFullYear();
    this.date = year + event.month + event.day; // год сделать нормальным, а не строкой
    this.dysplayDate =
      this.date.slice(6, 8) +
      "." +
      this.date.slice(4, 6) +
      "." +
      this.date.slice(0, 4);
    if (this.checkDateService.checkDate(this.nowTime, { day: Number(event.day), month: Number(event.month) - 1, year: Number(event.year)})) {
      this.getPartTimeList(this.dysplayDate);
    } else {
      this.visibleEmployeeTable = false
      this.sms.systemErrorMessage = this.checkDateService.textErrorCheck
    }
  }

  private getPartTimeList(requestDate: string) {
    this.rbs.setDownloadScreen();
    this.httpService.getEmployessParttime(requestDate, this.directionsService.streamID)
      .pipe(
        tap((res: ISelectionParttime) => {
          if (res.error === false) {
            this.visibleEmptyMessage = false;
            this.visibleEmployeeTable = true;
            this.partTimeList = res;
            this.bankTime = res.bank;
          } else {
            this.errorMsg = res.mes;
            this.visibleEmployeeTable = false;
            this.visibleEmptyMessage = true;
          }
          this.flagErrorRestBank = false
        }),
        finalize(() => {
          this.rbs.finalScreen();
        })
      ).subscribe({
      error: () => {
        //this.flagErrorRestBank = true
      }
    });
  }
}
