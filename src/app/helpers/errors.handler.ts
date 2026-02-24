import { ErrorHandler, Injectable, Injector } from '@angular/core';
import { RestService } from '../modules/shared/services/rest.service';
import { HttpClient } from '@angular/common/http';
import { SystemMessageService } from '../modules/shared/services/system-message.service';
import { Router } from '@angular/router';

@Injectable()
export class ErrorsHandler implements ErrorHandler {

  constructor(private injector: Injector) {}

  handleError(error: any) {
    console.error(error);

    if (!navigator.onLine) {
      const messageService = this.injector.get(SystemMessageService);
      messageService.systemErrorMessage = 'Нет сети';
    } else {
      const http = this.injector.get(HttpClient);
      const restService = this.injector.get(RestService);
      const route = this.injector.get(Router);
      let deviceInfo = null;
      try {
        deviceInfo = window["Android"].getDeviceModel();
      } catch  (e) {}
      http
        .post('/api/error/', {
          user_id: restService.auth['id'],
          message: error.stack || error.message,
          name: error.name,
          url: route.url,
          device_info: deviceInfo,

        })
        .subscribe(res => console.log('log', res));
    }
  };
}
