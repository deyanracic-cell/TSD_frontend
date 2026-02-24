import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TableService } from '../../services/table.service';
import { DirectionsService } from '../../services/directions.service';
import { RestService } from '../../../shared/services/rest.service';


@Component({
  selector: 'app-workers-tracking-directions',
  templateUrl: './workers-tracking-directions.html',
  styleUrls: ['./workers-tracking-directions.css']
})

export class WorkersTrackingDirectionsComponent implements OnInit {

  directionsList: any;
  errorMsg: string;

  constructor(private _tableService: TableService,
              public _restService: RestService,
              private _directionsService: DirectionsService,
              private _router: Router,
              private route: ActivatedRoute
  ) {}

   public ngOnInit(): void {
     this.directionsList = [];
     this.open();
   }

  changeDirection(streamName: string, idx: number): void {
    const self = this;

    this.directionsList.forEach(function(item: any) {
        if (item.streamName === streamName) {
          self._directionsService.streamName = item.streamName;
          self._directionsService.streamCode = item.streamCode;
          self._directionsService.streamEdit = item.streamEdit;

          self._router.navigate(['plan'], { relativeTo: self.route.parent});
        }
    });
  }

  open() {
    this.getDirections();
  }

  private getDirections(): void {
    this._tableService
        .getDirections(this._restService.auth.id)
        .subscribe(
          (res: any) => this.handleGetDirectionsAnswer(res),
          (err: any) => this.errorMsg = err
        );
  }

  private handleGetDirectionsAnswer(ans: Object): void {
    this.directionsList  = ans['data'];
    if (this.directionsList.length === 1) {
      this._directionsService.streamName = this.directionsList[0].streamName;
      this._directionsService.streamCode = this.directionsList[0].streamCode;
      this._directionsService.streamEdit = this.directionsList[0].streamEdit;
      this._router.navigate(['plan'], { relativeTo: this.route.parent });
    }
  }
}
