import { Component, OnInit } from '@angular/core';
import { StorageService } from '../../services/storage.service';
import taskStatus from '../../dictionary/dict'

@Component({
  selector: 'app-header-acceptance',
  templateUrl: './header-acceptance.component.html',
  styleUrls: ['./header-acceptance.component.css']
})
export class HeaderAcceptanceComponent implements OnInit {
  public taskStatus = taskStatus;

  constructor(public _storageService: StorageService,
  ) { }

  ngOnInit() {
  }

}
