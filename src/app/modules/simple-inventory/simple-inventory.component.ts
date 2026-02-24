import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import { SimpleInventoryStore } from './services/simple-inventory-store.service';

@Component({
  selector: 'app-simple-inventory',
  templateUrl: './simple-inventory.component.html',
  styleUrls: ['./simple-inventory.component.css']
})
export class SimpleInventoryComponent implements OnInit {

  constructor(
    public store: SimpleInventoryStore,
    private router: Router,
    private route: ActivatedRoute,
  ) { }

  ngOnInit() {
    this.router.navigate(['./menu-inventory'], { relativeTo: this.route.parent });
  }
}
