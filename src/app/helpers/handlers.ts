import { SystemMessageService } from '../modules/shared/services/system-message.service';
import { SharedModule } from '../modules/shared/shared.module';

export function RequestHandle(): MethodDecorator {
  return (target, propertyKey: string|symbol, descriptor: TypedPropertyDescriptor<any>): TypedPropertyDescriptor<any> => {
    return descriptor;
  }
}

export function ResponseHandle(handleParams: Object = {}): MethodDecorator {
  const defaultParams: Object = {
    message: 'Ошибка',
    messageType: 'warn',
    key: 'mes',
    handlerName: 'handleMessage',
    errorKey: 'error',
    errorCode: 'errorCode',
    error: false
  };
  const params: Object = {...defaultParams, ...handleParams};
  return (target, propertyKey: string | symbol, descriptor: TypedPropertyDescriptor<any>): TypedPropertyDescriptor<any> => {
    const original: Function = descriptor.value;
    descriptor.value = function (...args) {
      try {
        const ans = args[0];
        const error = ans[params['errorKey']];
        const errorCode = ans[params['errorCode']];
        if (!error && !errorCode) {
          return original.apply(this, args);
        } else {
          const message = ans[params['key']] || ans['message'] || params['message'];
          if (target[params['handlerName']]) {
            return target[params['handlerName']].apply(this, [message, params['messageType']]);
          } else {
            const systemMessageService: SystemMessageService = SharedModule.injector.get(SystemMessageService);
            systemMessageService.systemErrorMessage = message;
          }
        }
      } catch (e) {
        console.warn(e);
      }
    };
    return descriptor;
  };
}

export function ComponentHandlers(handleParams: Object = {}): ClassDecorator {
  const defaultParams: Object = {
    method: 'handleMessage',
    rbs: 'rbs'
  };
  const params: Object = {...defaultParams, ...handleParams};
  return (target: Function) => {
    target.prototype[params['method']] = target.prototype[params['method']] ||
      function (error: string|Error, type: MessageType = 'warn') {
        if (this[params['rbs']]) {
          try {
            this[params['rbs']].finalScreen();
          } catch (e) {
            console.warn(e);
          }
        }
        try {
          const systemMessageService: SystemMessageService = SharedModule.injector.get(SystemMessageService);
          const message: string = error instanceof Error ? error.message : error;
          switch (type) {
            case 'info':
              systemMessageService.systemInfoMessage = message;
              break;
            case 'success':
              systemMessageService.systemSuccessMessage = message;
              break;
            default:
              systemMessageService.systemErrorMessage = message;
              break;
          }
        } catch (e) {
          console.warn(e);
        }
      };
  }
}
