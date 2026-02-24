import {Component, OnInit, ViewChild} from '@angular/core';
import {SimpleInventoryApiServices} from "../../services/simple-inventory-api.service";
import {RequestBlockScreenComponent} from "../../../shared/components/request-block-screen/request-block-screen.component";
import {Segments, Segment, IResponceHeaderV2} from "../../interfaces/simple-inventory-api.interface";
import {SystemMessageService} from "../../../shared/services/system-message.service";
import {SimpleInventoryStatusService} from "../../services/simple-inventory-status-service.service";
import {SimpleInventorySegmentService} from "../../services/simple-inventory-segment.service";
import {ActivatedRoute, Router} from "@angular/router";

@Component({
  selector: 'app-simple-inventory-segment',
  templateUrl: './simple-inventory-segment.component.html',
  styleUrls: ['./simple-inventory-segment.component.css']
})
export class SimpleInventorySegmentComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent) rbs: RequestBlockScreenComponent
  segments: Segment[] = []
  segmentsCode = []

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private api: SimpleInventoryApiServices,
    private sms: SystemMessageService,
    private segmentService: SimpleInventorySegmentService,
    private statusService: SimpleInventoryStatusService,
  ) { }

  ngOnInit() {
    const status = this.statusService.getStatus()
    if (!status) {
      this.backToMenu()
    }
    this.rbs.setDownloadScreen()
    this.api.getSegment()
      .subscribe({
        next: (res: Segments) => {
          // Удаляем все дублирующие элементы в массиве
          this.segments = res.data.filter((item, index, array) =>
              index === array.findIndex(otherItem =>
                otherItem.segmentCode === item.segmentCode &&
                otherItem.segmentName === item.segmentName &&
                otherItem.wareCode === item.wareCode
              )
          );
          this.segments.forEach(segment => segment.select = false)
          this.rbs.finalScreen()
        },
        error: (error: IResponceHeaderV2) => {
          this.rbs.finalScreen()
          this.sms.systemErrorMessage = error.mes;
        }
      })
  }

  selectSegment(selectedSegment: Segment) {
    this.segments.some((segment: Segment) => {
      if (segment.segmentCode === selectedSegment.segmentCode) {
        if (segment.select) {
          segment.select = !segment.select;
          this.putSegment(segment.segmentCode)
          return true;
        } else {
          this.pushSegment(selectedSegment.segmentCode);
        }
        segment.select = !segment.select;
      }
      return false;
    });
  }

  pushSegment(segmentCode: string) {
    this.segmentsCode.push({
      segmentCode: segmentCode,
    })
  }

  putSegment (segmentCode: string) {
    this.segmentsCode = this.segmentsCode.filter(item => item.segmentCode !== segmentCode);
  }

  checkSegmentCode (segment: Segment) {
    if (segment.select) {
      return 'accent'
    } else {
      return 'primary'
    }
  }

  sendingSegment () {
    this.segmentService.setSegment(this.segmentsCode)
    this.router.navigate(['./base'], { relativeTo: this.route.parent });
  }

  backToMenu() {
    this.router.navigate(['menu-inventory'], { relativeTo: this.route.parent })
  }
}
