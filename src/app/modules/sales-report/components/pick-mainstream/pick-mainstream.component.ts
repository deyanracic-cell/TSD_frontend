import { Component, OnInit } from '@angular/core';
import { RestService } from '../../../shared/services/rest.service';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { UrlModels } from '../../../../models/urls.model';
import { SalesReportDataService } from '../../services/sales-report-data.service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-pick-mainstream',
  templateUrl: './pick-mainstream.component.html',
  styleUrls: ['./pick-mainstream.component.css']
})
export class PickMainstreamComponent implements OnInit {
  public load: boolean;

  constructor(private _restService: RestService,
              private _systemMesService: SystemMessageService,
              public _salesReportDataService: SalesReportDataService,
              private _router: Router,
              private _route: ActivatedRoute,
  ) { }

  ngOnInit() {
    this._salesReportDataService.chosenMainstream = this._salesReportDataService.chosenMainstream || {};
    this.load = true;
    this.getDirections()
  }

  private getDirections(): void {
   this._restService.get(UrlModels.apiDirections.replace('{user_id}', this._restService.auth.id))
        .subscribe(
          (res: any) => this.handleGetDirectionsAnswer(res),
          (err: any) => this._systemMesService.systemErrorMessage = err
        );
  }
  private handleGetDirectionsAnswer(data) {
    if (data['err']) {
      this._systemMesService.systemErrorMessage = data['err']
    } else if (data['data'].length === 0) {
      this._systemMesService.systemErrorMessage = 'Нет доступных направлений'
    } else {
      this._salesReportDataService.availableMainstream = data['data'].filter(
        x => !(x['streamName'].includes('Торговля') || x['streamName'].includes('торговля'))
      );
      this.load = false;
    }
  }

  public pickMainstream(val) {
    this._salesReportDataService.chosenMainstream = val;
    this._router.navigate(['today'], {relativeTo: this._route.parent})
    // this._router.navigate(['period'], {relativeTo: this._route.parent})
  }


}
