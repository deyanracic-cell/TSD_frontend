import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-gate-man-info',
  templateUrl: './gate-man-info.component.html',
  styleUrls: ['./gate-man-info.component.css']
})
export class GateManInfoComponent implements OnInit {

  _showWindow: boolean;
  data: Object;
  bodyMsg: string;

  constructor() { }

  ngOnInit() {
    this._showWindow = false;
  }

  /**
   * Метод открывает окно с изменениями информации по поставщику.
   * @method showWindow
   */
  showWindow(data: Object): void {
    this._showWindow = true;
    this.data = data;
    this.fillBodyMsg(data);
  }

  private fillBodyMsg(data: Object): void {
    if (data['gate']['GSTATUS'] === 1) {
      this.bodyMsg = 'Поставщик ' + data['extData']['OBJNAME'] + ' поставлен в очередь.';
    } else if (data['gate']['GSTATUS'] === 2) {
      this.bodyMsg = 'Поставщик ' + data['extData']['OBJNAME'] +
        ' назначен на ворота "' + data['gate']['NAMEZONE'] + '" ';
    }
  }

  close(): void {
    this._showWindow = false;
  }
}
