import { Component, OnInit, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-gate-queue-modal',
  templateUrl: 'gate-queue-modal.component.html',
  styleUrls: ['gate-queue-modal.component.css']
})
export class GateQueueModalComponent implements OnInit {

  @Output()
  changeOn = new EventEmitter();

  _showWindow: boolean;
  private gate: any;

  constructor() { }

  ngOnInit() {
    this._showWindow = false;
  }

  public showWindow(gate: any): void {
    this.gate = gate;
    this._showWindow = true;
  }

  private closeWindow(): void {
    this._showWindow = false;
  }

  private insertInQueue(): void {
    this.changeOn.emit({
      status: 3,
      gate: this.gate
    })
    this._showWindow = false;
  }

  private resortQueue(): void {
    this.changeOn.emit({
      status: 5,
      gate: this.gate
    })
    this._showWindow = false;
  }

}
