import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { DeleteMarkComponent } from "./components/delete-mark/delete-mark.component";
import { WriteOffMarksComponent } from "./write-off-marks.component";

const routes: Routes = [
  {
    component: WriteOffMarksComponent,
    path: '',
    children: [
    ]
  },
  {
    path: 'delete-marks',
    component: DeleteMarkComponent,
    children: [
      // {
      //   path: '',
      //   component: DeleteMarkComponent,
      // },
    ]
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class WriteOffMarksRouting {

}
