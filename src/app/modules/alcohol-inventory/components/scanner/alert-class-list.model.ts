import { Injectable } from '@angular/core';

@Injectable()
export class AlertClassListModel {
    public static default = 'alert-default';
    public static success = 'alert-success';
    public static danger = 'alert-danger';
    public static warning = 'alert-warning';
}
