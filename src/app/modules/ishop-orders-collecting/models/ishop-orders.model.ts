// ВРОДЕ НЕ ИСПОЛЬЗУЕТСЯ


/**
 * Статус отборки товара.
 */
enum PickingStatus {
  /** НЕ ОТОБРАН */
  NOT_SELECTED = 0,

  /** ОТОБРАН */
  SELECTED = 1,

  /** НЕ ХВАТАЕТ */
  NOT_ENOUGH = 2,

  /** ОТСУТСВУЕТ */
  NOT_FOUND = 3,
}


export interface HttpOrderWare {
  error: boolean,
  message: string,
  code?: Number,
  data?: OrderWare
}

/**
 * Данные товара отборки, которые возвращает бэк.
 */
export interface OrderWare {
  code: string,
  name: string,

  /** Количество в заказе. */
  quantity: Number,
  /** Количество отобрано. */
  order: Number,
  /** Код статуса отборки. */
  status: PickingStatus,
  /** Номер заказа отборки. */
  orderId: Number
}
