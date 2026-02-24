import {Component, OnDestroy, OnInit, ViewChild} from "@angular/core";
import {DirectionsService} from "../../services/directions.service";
import {ActivatedRoute, Router} from "@angular/router";
import {OutsourcingService} from "../../services/outsourcing.service";
import {Observable, of, Subject} from "rxjs";
import {
  BankOfHours,
  IWorkersTrackingOutsourcingEmployee,
  IWorkersTrackingOutsourcingEmployeeData,
  IWorkersTrackingOutsourcingEmployeeItem,
} from "../../interfaces/workers-tracking-outsourcing.interface";
import {catchError, finalize, map, switchMap, tap} from "rxjs/operators";
import {MatDatepickerInputEvent} from "@angular/material/datepicker/typings/datepicker-input";
import * as moment from "moment";
import {RequestBlockScreenService} from "../../../shared/services/request-block-screen.service";
import {SystemMessageService} from "../../../shared/services/system-message.service";
import {KeyboardModalParttimeComponent } from "../modal/keyboard/keyboard-modal";
import {HttpService} from "../../services/http.service";
import {HourBankOutsourcing} from "../../interfaces/workers-bank.interface";
import {CheckDateService} from "../../services/check-date.service";

@Component({
  selector: "app-workers-tracking-outsourcing",
  templateUrl: "./workers-tracking-outsourcing.component.html",
  styleUrls: ["./workers-tracking-outsourcing.component.css"],
})
export class WorkersTrackingOutsourcingComponent implements OnInit, OnDestroy {
  @ViewChild(KeyboardModalParttimeComponent)
  keyboardModalComponent: KeyboardModalParttimeComponent;
  loading = false;
  date = new Date();
  employees: IWorkersTrackingOutsourcingEmployee[] = [];
  bankOfHours: BankOfHours
  flagchangeDate = false
  outsourcingRestrict: boolean
  bankTime: HourBankOutsourcing[]
  flagErrorRestBank = false
  now = new Date();
  public visibleEmployeeTable = false;

  private destroyed$ = new Subject();

  get pickerDate() {
    return this.date;
  }

  get directionName() {
    return this.directionsService.streamName;
  }

  constructor(
    private directionsService: DirectionsService,
    private router: Router,
    private route: ActivatedRoute,
    private outsourcingService: OutsourcingService,
    private rbs: RequestBlockScreenService,
    private messenger: SystemMessageService,
    private httpService: HttpService,
    private checkDateService: CheckDateService
  ) {}

  ngOnInit() {
    if (!this.directionsService.streamCode) {
      this.openDirectionsList();
    } else {
      this.date.setDate(this.now.getDate() - 1)
      this.updateData()
    }
  }

  ngOnDestroy() {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  getList(): Observable<IWorkersTrackingOutsourcingEmployee[]> {
    return this.httpService
      .getEmployessOutsourcing(this.directionsService.streamCode, this.date)
      .pipe(
        tap(({ data, bank, noRestrict }) => {
          this.employees = data;
          this.bankTime = bank;
          this.flagErrorRestBank = false
          this.outsourcingRestrict = noRestrict;
        }),
        map(({ data }) => data),
        catchError((error) => {
          this.messenger.systemErrorMessage = error.message || error.error.message || String(error);
          this.flagErrorRestBank = true;
          this.employees = [];
          this.bankTime = [];
          this.outsourcingRestrict = false;
          return of([]);
        }),
      );
  }

  openDirectionsList(): void {
    this.router.navigate(["employees"], { relativeTo: this.route.root }).then();
  }

  checkBank(bank: number): number | string {
    return bank != null ? bank : 'Нет данных'
  }

  updateData() {
    if (this.checkDateService.checkDate(this.now,
      { day: this.date.getDate(), month: this.date.getMonth(), year: this.date.getFullYear()})) {
      this.rbs.setDownloadScreen();
      this.getList()
        .pipe(finalize(() => this.rbs.finalScreen()))
        .subscribe({
          next: () => {
            this.visibleEmployeeTable = true
          }
        });
    } else {
      this.visibleEmployeeTable = false
      this.messenger.systemErrorMessage = this.checkDateService.textErrorCheck
    }
  }

  changeDate(diff: number): void {
    const newDate = new Date(this.date);
    newDate.setDate(newDate.getDate() + diff);
    this.date = newDate;
    this.updateData()
  }

  changeDateEvent(e: MatDatepickerInputEvent<Date>): void {
    this.date = e.value;
    this.flagchangeDate = true
    this.updateData()
  }

  employeeWorkTimeData(
    nameGuid: string,
    presence_view: string,
    element: IWorkersTrackingOutsourcingEmployeeItem,
    update: Partial<IWorkersTrackingOutsourcingEmployeeData>
  ): IWorkersTrackingOutsourcingEmployeeData[] {
    const timeStart = moment(element.timeStart).format("YYYY-MM-DDTHH:mm:SS");
    const data = {
      nameGuid: nameGuid,
      presence_view: presence_view,
      directionCode: element.directionCode,
      timeStart: timeStart,
      codeTypeWork: element.codeTypeWork,
      presence: element.presence,
      presenceNight: element.presenceNight,
      rating: element.rating,
      guidCounterParty: element.guidCounterParty,
      guidStringTask: element.guidStringTask
    } as IWorkersTrackingOutsourcingEmployeeData;
    return [{ ...data, ...update }]
  }

  update(data: any): void {
    this.updateEmployee(data.params.nameGuid, data.params.presence_view, data.params.element, data.params.update);
  }

  updateEmployee(
    nameGuid: string,
    presence_view: string,
    element: IWorkersTrackingOutsourcingEmployeeItem,
    update: Partial<IWorkersTrackingOutsourcingEmployeeData>
  ): void {
    this.loading = true;
    this.outsourcingService
      .putOutsourcingWorkTime(this.employeeWorkTimeData(nameGuid, presence_view, element, update))
      .pipe(
        switchMap(() => this.getList()),
        finalize(() => this.rbs.finalScreen())
      )
      .subscribe();
  }

  openEmployeeDialog(employee: IWorkersTrackingOutsourcingEmployee, element: IWorkersTrackingOutsourcingEmployeeItem): void {
    this.keyboardModalComponent.open(employee, element, 'outsourcing', this.outsourcingRestrict, this.date)
  }

  // Функция для проверки, находится ли дата в пределах последних семи дней
  checkDate(
    employee: IWorkersTrackingOutsourcingEmployee,
    date: Date, flagchangeDate: boolean,
    action: string,
    workType?: IWorkersTrackingOutsourcingEmployeeItem
  ): void {
    const currentDate = new Date(); // Текущая дата и время
    const sevenDaysAgo = new Date(currentDate); // Копия текущей даты
    const daysOffset = flagchangeDate ? 14 : 14;
    sevenDaysAgo.setUTCDate(currentDate.getUTCDate() - daysOffset); // Устанавливаем дату на 7 дней назад
    if (date <= currentDate) {
      switch (action) {
        case "open":
          workType.paid ? this.messenger.systemErrorMessage = "Смена оплачена, редактирование запрещено"
            : this.openEmployeeDialog(employee, workType);
          break;
        default:
          this.messenger.systemErrorMessage = "Неизвестное действие";
          break;
      }
    } else {
      this.messenger.systemErrorMessage = "Нельзя табелировать сотрудника позже сегодняшней даты"
    }
  }
}
