export enum OrderReturnStatus {
  AVAILABLE = "AVAILABLE",
  PROCESSING = "PROCESSING",
  PAUSE = "PAUSE",
  CANCELED = "CANCELED",
  ERROR = "ERROR",
  DONE = "DONE",
  PAYMENT_PROCESSING = "PAYMENT_PROCESSING",
}


export function getOrderReturnStatusDescription(status: OrderReturnStatus): string {
  const statusesDescriptions = {
    [OrderReturnStatus.AVAILABLE]: "Доступно для возврата",
    [OrderReturnStatus.PROCESSING]: "В процессе возврата",
    [OrderReturnStatus.PAUSE]: "Возврат приостановлен",
    [OrderReturnStatus.CANCELED]: "Возврат отменен",
    [OrderReturnStatus.ERROR]: "Возврат со статусом ошибки",
    [OrderReturnStatus.DONE]: "Возврат завершен",
    [OrderReturnStatus.PAYMENT_PROCESSING]: "Обработка платежа"
  };

  return statusesDescriptions[status];
}

export function getOrderReturnStatusTitle(status: OrderReturnStatus): string {
  const statusTitles = {
    [OrderReturnStatus.AVAILABLE]: "Доступен",
    [OrderReturnStatus.PROCESSING]: "В процессе",
    [OrderReturnStatus.PAUSE]: "Приостановлен",
    [OrderReturnStatus.CANCELED]: "Отменен",
    [OrderReturnStatus.ERROR]: "Ошибка",
    [OrderReturnStatus.DONE]: "Выполнен",
    [OrderReturnStatus.PAYMENT_PROCESSING]: "Обработка"
  };

  return statusTitles[status];
}
