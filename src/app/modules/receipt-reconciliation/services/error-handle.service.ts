import {Injectable} from "@angular/core";
import {RestService} from "../../shared/services/rest.service";
import {SystemMessageService} from "../../shared/services/system-message.service";

@Injectable({
  providedIn: 'root'
})
export class ErrorHandleService {
  constructor(
    private messenger: SystemMessageService,
  ) { }

  errorAlarm(err) {
    if (err) {
      if (err.mes) {
        this.messenger.systemErrorMessage = err.mes
      } else if (err.message) {
        this.messenger.systemErrorMessage = err.message
      } else {
        this.messenger.systemErrorMessage = "Ошибка вызова API со стороны 1С"
      }
    } else {
      this.messenger.systemErrorMessage = "Неизвестная ошибка"
    }
  }
}
