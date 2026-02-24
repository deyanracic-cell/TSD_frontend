import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-gate-man',
  templateUrl: './gate-man.component.html',
  styleUrls: ['./gate-man.component.css']
})
export class GateManComponent implements OnInit {

  constructor(
    private route: ActivatedRoute,
    private router: Router
  ) { }

  ngOnInit() {
    this.router.navigate(['view'], {relativeTo: this.route.parent});
  }

}
