import { Component, OnInit } from '@angular/core';
import { PopolnenieService } from "../../services/popolnenie.service";

@Component({
  selector: 'app-routes',
  templateUrl: './routes.component.html',
  styleUrls: ['./routes.component.css']
})
export class RoutesComponent implements OnInit {

  constructor(
    public _data_storage: PopolnenieService
  ) { }

  ngOnInit() {
  }

}
