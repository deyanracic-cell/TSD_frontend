import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { ApplicationComponent } from "./components/application/application.component";
import { OutsourcingApplicationMainComponent } from "./outsourcing-application.component";
import { OutsourcingApplicationMonthsComponent } from "./components/months/months.component";
import { OutsourcingApplicationAddComponent } from "./components/application-add/application-add.component";

const routes: Routes = [
  {
    component: OutsourcingApplicationMainComponent,
    path: "",
    children: [],
  },
  {
    path: "months",
    component: OutsourcingApplicationMonthsComponent,
    children: [],
  },
  {
    path: "application",
    component: ApplicationComponent,
    children: [
      // {
      //   component: OutsourcingApplicationAddComponent,
      //   path: 'add',
      //   children: []
      // }
    ],
  },
  {
    path: "application/add",
    component: OutsourcingApplicationAddComponent,
    children: [],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class OutsourcingApplicationRouting {}
