import { Component, OnInit, ViewChild } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { RequestBlockScreenComponent } from "../shared/components/request-block-screen/request-block-screen.component";
import { SystemMessageService } from "../shared/services/system-message.service";
import { OutsourcingApplicationApiService } from "./services/outsourcing-application-api.service";
import { OutsourcingApplicationStoreService } from "./services/outsourcing-application-store.service";
import { Direction } from "./models/outsourcing-application.models";
import { RestService } from "../shared/services/rest.service";
// import { OutsourcingApplicationApiMockService } from "./services/outsourcing-application-api-mock.service";

@Component({
  selector: "app-outsourcing-application",
  templateUrl: "./outsourcing-application.component.html",
  styleUrls: ["./outsourcing-application.component.css"],
})
export class OutsourcingApplicationMainComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent) rbs: RequestBlockScreenComponent;

  directionsList: Direction[];

  constructor(
    public _restService: RestService,
    public store: OutsourcingApplicationStoreService,
    private api: OutsourcingApplicationApiService,
    private route: ActivatedRoute,
    private router: Router,
    private sms: SystemMessageService
  ) {}

  ngOnInit() {
    this.store.clear();
    this.loadDirections();
    this.directionsList = [];
  }

  private loadDirections(): void {
    this.rbs.setDownloadScreen();
    this.api.findDirections().subscribe(
      (res) => {
        this.directionsList = res.data;
        if (res.data.length === 1) {
          this.selectDirection(res.data[0]);
        }
      },
      (err) => this.flowError(err),
      () => this.rbs.finalScreen()
    );
  }

  public selectDirection(direction: Direction): void {
    if (!direction) return;
    this.store.direction = direction;
    this.router.navigate(["months"], { relativeTo: this.route });
  }

  /**
   * Вспомогательный метод для показа ошибки пользователю.
   * @param error текст ошибки для показа пользователю или объект с полем mes содержащий текст ошибки.
   */
  private flowError(error): void {
    this.sms.systemErrorMessage = String(error.mes || error);
    this.rbs.finalScreen();
  }
}
