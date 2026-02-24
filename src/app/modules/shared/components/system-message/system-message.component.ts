import { Component, OnInit } from '@angular/core';

import { SystemMessageService } from '../../services/system-message.service';

@Component({
  selector: 'app-system-message',
  templateUrl: './system-message.component.html',
  styleUrls: ['./system-message.component.css']
})
export class SystemMessageComponent implements OnInit {

  constructor(
    public sysMsgService: SystemMessageService
  ) {}

  ngOnInit() {
  }

  cleanAlerts(): void {
    this.sysMsgService.clearMessages();
  }

}
