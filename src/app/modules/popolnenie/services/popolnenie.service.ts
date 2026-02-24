import { Injectable } from '@angular/core';
import { GetDataService } from "./get-data.service";
import { User } from "../model/user";
import {RestService} from "../../shared/services/rest.service";

@Injectable()
export class PopolnenieService {

  public user: User;

  public getPopolnenieData: Function;
  public startPopolnenie: Function;

  constructor(
    private _get_data: GetDataService,
    private _rest_service: RestService
  ) { }

  private _all_tasks: Array<Object> = [];
  get all_tasks() {return this._all_tasks}
  set all_tasks(value: Array<Object>) {this._all_tasks = value}

  private return_all_task() {return this._all_tasks}

  public createUser(data) {
    if (this.user) this.user.kill_user();
    this.user = new User(data, this.return_all_task.bind(this))
  }



}
