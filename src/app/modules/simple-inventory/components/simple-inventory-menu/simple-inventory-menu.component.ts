import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from "@angular/router";
import {of} from "rxjs";
import {SimpleInventoryStatusService} from "../../services/simple-inventory-status-service.service";
import {SimpleInventoryApiServices} from "../../services/simple-inventory-api.service";
import {NewTaskTypes} from "../../../../models/task-types.model";
import {catchError, tap} from "rxjs/operators";
import {IResponceTask, Segment} from "../../interfaces/simple-inventory-api.interface";
import {hmsResponseHandler} from "../../../../helpers/hmsHandler";
import {SimpleInventorySegmentService} from "../../services/simple-inventory-segment.service";

@Component({
  selector: 'app-simple-inventory-menu',
  templateUrl: './simple-inventory-menu.component.html',
  styleUrls: ['./simple-inventory-menu.component.css']
})
export class SimpleInventoryMenuComponent implements OnInit {
  segmentsCode = []

  constructor(
    private statusService: SimpleInventoryStatusService,
    private segmentService: SimpleInventorySegmentService,
    private api: SimpleInventoryApiServices,
    private router: Router,
    private route: ActivatedRoute
  ) {
  }

  ngOnInit() {}

  public backToMenu() {
    this.router.navigate(['menu'])
  }

  public goToSimpleInventory() {
    this.statusService.setStatus('base')
    this.router.navigate(['./base'], { relativeTo: this.route.parent });
  }

  public goToInventoryBaseBalance() {
    this.statusService.setStatus('baseBalance')
    this.api.getTask(NewTaskTypes.simpleInventoryBasedBalance).pipe(
      tap((res: IResponceTask) => {
        if (res.SIMPLEINVENTORYOFOPERBAL && res.SIMPLEINVENTORYOFOPERBAL.tasks[0].segments.length > 0) {
          const activeDocs = res.SIMPLEINVENTORYOFOPERBAL.tasks.find((task) => task.status === "PERFORMED");
          if (activeDocs) {
            activeDocs.segments.forEach((segment: Segment) => {
              this.segmentsCode.push({
                segmentCode: segment.segmentCode,
              })
            })
            this.segmentService.setSegment(this.segmentsCode)
            this.router.navigate(['./base'], { relativeTo: this.route.parent });
          } else {
            this.router.navigate(['./segment'], { relativeTo: this.route.parent });
          }
        } else {
          this.router.navigate(['./segment'], { relativeTo: this.route.parent });
        }
      }),
      catchError((error) => {
        hmsResponseHandler(error)
        return of(null); // Возвращаем пустой Observable, чтобы завершить поток
      })
    ).subscribe();
  }
}
