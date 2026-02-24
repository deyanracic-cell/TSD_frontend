import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router'

@Component({
  selector: 'app-complicated-inventory',
  templateUrl: './complicated-inventory.component.html',
  styleUrls: ['./complicated-inventory.component.css']
})
export class ComplicatedInventoryComponent implements OnInit {

  constructor(
    private router: Router,
    private route: ActivatedRoute
  ) {
    router.navigate(['load-tasks'], {relativeTo: route.parent})
  }

  ngOnInit() {
  }

}
