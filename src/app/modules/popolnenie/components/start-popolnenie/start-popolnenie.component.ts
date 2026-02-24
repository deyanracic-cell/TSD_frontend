import { Component, OnInit } from '@angular/core';
import {ActivatedRoute, Router} from "@angular/router";
import {RestService} from "../../../shared/services/rest.service";

@Component({
  selector: 'app-start-popolnenie',
  templateUrl: './start-popolnenie.component.html',
  styleUrls: ['./start-popolnenie.component.css']
})
export class StartPopolnenieComponent implements OnInit {


  constructor(private _router: Router,
              private _route: ActivatedRoute,
              private _restService: RestService
  ) { }

  ngOnInit() {
    if (this._restService.auth['id']) {
      this._router.navigate(['tasks'], {relativeTo: this._route.parent})
    } else {
      this._router.navigate(['login'])
    }
  }

}
