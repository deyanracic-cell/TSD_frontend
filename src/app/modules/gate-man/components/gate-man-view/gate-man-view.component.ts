import { Component, OnInit, ViewChild } from '@angular/core';

import { GateManService } from '../../services/gate-man.service';

@Component({
  selector: 'app-gate-man-view',
  templateUrl: './gate-man-view.component.html',
  styleUrls: ['./gate-man-view.component.css']
})
export class GateManViewComponent implements OnInit {

  active2: string;
  active1: string;

  errorMsg: string;

  constructor(
    private localSerivce: GateManService
  ) {}

  ngOnInit() {
    // this.localSerivce.modeParam = 'active';
    // this.active1 = this.localSerivce.modeParam;
    if (!this.localSerivce._active1Param && !this.localSerivce._active2Param) {
      this.localSerivce._active1Param = 'active';
      this.localSerivce._active2Param = '';
    }
    this.active1 = this.localSerivce._active1Param;
    this.active2 = this.localSerivce._active2Param;
    this.errorMsg = '';
  }

  toggle(state: number): void {
    if (state === 1) {
      // this.localSerivce.modeParam = 'active';
      // this.active1 = this.localSerivce.modeParam;
      this.localSerivce._active1Param = 'active';
      this.localSerivce._active2Param = '';
      this.active1 = this.localSerivce._active1Param;
      this.active2 = this.localSerivce._active2Param;
    } else if (state === 2) {
        // this.localSerivce.modeParam = 'active';
        this.localSerivce._active1Param = '';
        this.localSerivce._active2Param = 'active';
        this.active1 =  this.localSerivce._active1Param;
        // this.active2 = this.localSerivce.modeParam;
        this.active2 = this.localSerivce._active2Param;
    }
  }

  handleEvent(event: Object): void {
    if (event['error'] === true) {
      this.errorMsg = event['mes'];
    }
  }

}
