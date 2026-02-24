import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router'

@Component({
  selector: 'app-message-spvs',
  templateUrl: './message-spvs.component.html',
  styleUrls: ['./message-spvs.component.css']
})
export class MessageSpvsComponent implements OnInit {

  constructor(
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit() {
    this.router.navigate(['load'], {relativeTo: this.route.parent})
  }

}
