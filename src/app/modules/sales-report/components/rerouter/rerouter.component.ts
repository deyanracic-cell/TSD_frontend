import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-rerouter',
  templateUrl: './rerouter.component.html',
  styleUrls: ['./rerouter.component.css']
})
export class RerouterComponent implements OnInit {

  constructor(private _router: Router,
              private _route: ActivatedRoute
  ) {}

  ngOnInit() {
    this._router.navigate(['mainstream'], {relativeTo: this._route.parent})
  }

}
