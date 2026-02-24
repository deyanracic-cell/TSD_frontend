import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { OutsourcingApplicationMainComponent } from "./outsourcing-application.component";
import { OutsourcingApplicationRouting } from "./outsourcing-application.routing";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { SharedModule } from "../shared/shared.module";
import { OutsourcingApplicationApiService } from "./services/outsourcing-application-api.service";
import { OutsourcingApplicationStoreService } from "./services/outsourcing-application-store.service";
import { ApplicationComponent } from "./components/application/application.component";
import { OutsourcingApplicationMonthsComponent } from "./components/months/months.component";
import { OutsourcingApplicationAddComponent } from "./components/application-add/application-add.component";

@NgModule({
  declarations: [
    OutsourcingApplicationMainComponent,
    OutsourcingApplicationMonthsComponent,
    ApplicationComponent,
    OutsourcingApplicationAddComponent,
  ],
  imports: [
    CommonModule,
    SharedModule,
    OutsourcingApplicationRouting,
    ReactiveFormsModule,
    FormsModule,
  ],
  providers: [
    {
      provide: OutsourcingApplicationApiService,
      useClass: OutsourcingApplicationApiService,
    },
    OutsourcingApplicationStoreService,
  ],
})
export class OutsourcingApplicationModule {}
