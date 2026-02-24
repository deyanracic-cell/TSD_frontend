import { Component, OnInit, ViewChild } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { RequestBlockScreenComponent } from "app/modules/shared/components/request-block-screen/request-block-screen.component";
import { SystemMessageService } from "app/modules/shared/services/system-message.service";
import {
  ApplicationData,
  ApplicationTableData,
} from "../../models/outsourcing-application.models";
import { OutsourcingApplicationApiService } from "../../services/outsourcing-application-api.service";
import { OutsourcingApplicationStoreService } from "../../services/outsourcing-application-store.service";
import { tap } from "rxjs/operators";
import { AreYouSureComponent } from "app/modules/shared/components/are-you-sure/are-you-sure.component";

@Component({
  selector: "app-application",
  templateUrl: "./application.component.html",
  styleUrls: ["./application.component.css"],
})
export class ApplicationComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent) rbs: RequestBlockScreenComponent;
  @ViewChild(AreYouSureComponent)
  ays: AreYouSureComponent;
  tableData: ApplicationTableData[];

  constructor(
    public store: OutsourcingApplicationStoreService,
    private router: Router,
    private route: ActivatedRoute,
    private sms: SystemMessageService,
    private api: OutsourcingApplicationApiService
  ) {}

  ngOnInit() {
    if (!this.store.direction) {
      this.back();
    }
    this.tableData = [];
    this.loadApplication();
    this.loadTypeWorks();
    this.loadSchedules();
    this.loadBankOfHours();
  }

  public back(): void {
    this.router.navigate(["../"], { relativeTo: this.route });
  }

  tryBack() {
    if (this.store.newData.length !== 0) {
      this.sms.clearMessages();
      this.ays.open(
        "",
        "Текущие данные не сохранены. Вы уверены, что хотите вернуться назад?",
        "",
        ""
      );
    } else {
      this.back();
    }
  }

  changeOn(event: Object): void {
    if (event["value"] === true) {
      this.back();
    }
  }

  private loadTypeWorks(): void {
    // this.rbs.setDownloadScreen();
    this.api.getTypeWork(this.store.direction.streamCode).subscribe(
      (res) => (this.store.typeWork = res.data),
      (err) => this.flowError(err)
      // () => this.rbs.finalScreen()
    );
  }

  private loadBankOfHours(): void {
    // this.rbs.setDownloadScreen();
    this.api
      .getBankOfHours(this.store.direction.streamCode, this.store.month.number)
      .subscribe(
        (res) => (this.store.bankOfHours = res.data),
        (err) => this.flowError(err)
        // () => this.rbs.finalScreen()
      );
  }

  private loadSchedules(): void {
    // this.rbs.setDownloadScreen();
    this.api.getSchedule(this.store.direction.streamCode).subscribe(
      (res) => (this.store.schedule = res.data),
      (err) => this.flowError(err)
      // () => this.rbs.finalScreen()
    );
  }

  private loadApplication(): void {
    this.rbs.setDownloadScreen();
    this.api
      .getApplication(this.store.direction ? this.store.direction.streamCode : '', this.store.month.number)
      .subscribe(
        (res) => {
          const groupData: ApplicationTableData[] =  res.data ? res.data.reduce(
            (a: ApplicationTableData[], b: ApplicationData) => {
              const index = a.findIndex(
                (i: ApplicationTableData) =>
                  i.typeWork === b.typeWork &&
                  i.dateStart === b.dateStart &&
                  i.dateEnd === b.dateEnd &&
                  i.gender === b.gender &&
                  i.schedule === b.schedule
              );
              if (index > -1) {
                a[index].count += 1;
              } else {
                a.push({
                  count: 1,
                  typeWork: b.typeWork,
                  dateStart: b.dateStart,
                  dateEnd: b.dateEnd,
                  gender: b.gender,
                  schedule: b.schedule,
                });
              }
              return a;
            },
            []
          ) : [];
          this.tableData = groupData;
        },
        (err) => this.flowError(err),
        () => this.rbs.finalScreen()
      );
  }

  public delRowApplication(index: number): void {
    this.store.newData.splice(index, 1);
  }

  public saveApplication() {
    this.rbs.setDownloadScreen();
    if (this.store.newData.length === 0) {
      this.flowError("Нет данных для добавления!");
    } else {
      this.api
        .saveApplication(
          this.store.newData,
          this.store.direction.streamCode,
          this.store.month.number
        )
        .pipe(tap((res) => this.throwResponesError(res)))
        .subscribe(
          (res) => {
            this.store.newData = [];
            this.loadApplication();
            this.loadBankOfHours();
            this.sms.systemSuccessMessage = "Заявка сохранена!";
          },
          (err) => this.flowError(err),
          () => this.rbs.finalScreen()
        );
    }
  }

  openAddDialog(): void {
    this.router.navigate(["add"], { relativeTo: this.route });
  }

  private throwResponesError(res) {
    if (res.error) throw new Error(res.mes);
  }

  private flowError(error): void {
    this.sms.systemErrorMessage = String(error.mes || error);
    this.rbs.finalScreen();
  }
}
