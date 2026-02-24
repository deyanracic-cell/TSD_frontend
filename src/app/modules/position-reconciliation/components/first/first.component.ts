import { Component, OnInit, Type } from '@angular/core';
import { Screen } from "../../models/screen.model";
import { PositionReconcliationStore } from '../../services/store';

@Component({
  selector: 'app-first',
  templateUrl: './first.component.html',
  styleUrls: ['./first.component.css']
})
export class FirstComponent implements OnInit, Screen {

  goBack: () => void
  setScreen: (screen: Type<any>) => void

  constructor(private store: PositionReconcliationStore) { }

  ngOnInit() {
  }

  createTask() {
    this.store.getOrCreateTask();
  }

}
