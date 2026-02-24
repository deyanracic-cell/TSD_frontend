import { StartPopolnenieComponent } from "./components/start-popolnenie/start-popolnenie.component";
import { TasksComponent } from "./components/tasks/tasks.component";
import { PickProductComponent } from "./components/pick-product/pick-product.component";
import { RoutesComponent } from "./components/routes/routes.component";
export const PopolnenieRoutes = [
  {
    path: '',
    component: StartPopolnenieComponent,
    children: [
      {
        path: '',
        component: TasksComponent
      },
      {
        path: 'tasks',
        component: TasksComponent
      },
      {
        path: 'products',
        component: PickProductComponent
      },
      {
        path: 'routes',
        component: RoutesComponent
      }
    ]
  }
];
