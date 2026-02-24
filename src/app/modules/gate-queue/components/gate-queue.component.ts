import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-gate-queue',
  templateUrl: 'gate-queue.component.html',
  styleUrls: ['gate-queue.component.css']
})
export class GateQueueComponent implements OnInit {
  constructor(
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit() {
    this.router.navigate(['list'], {relativeTo: this.route.parent});
  }

}
