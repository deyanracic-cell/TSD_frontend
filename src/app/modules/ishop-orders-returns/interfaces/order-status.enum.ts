export enum OrderStatus {
  // Новый заказ (только создан и обрабатывается менеджером)
  NEW = "NEW",

  // По заказу выполнено холдирование средства.
  HELD = "HELD",

  // Заказ переда в отборку (ожидает отборки)
  PICKING_WAIT = "PICKING_WAIT",

  // Заказ взят в работу (отбирается).
  PICKING = "PICKING",

  // Подготовка заказа к доставке (комплектация), фасовка по пакетам и т.п..
  DELIVERY_PREPARE = "DELIVERY_PREPARE",

  // заказ собран и ожидает доставки.
  DELIVERY_WAIT = "DELIVERY_WAIT",

  // Заказ собран и ожидает самовывоза
  ISSUE_WAIT = "ISSUE_WAIT",

  // Заказ отдан в доставку
  DELIVERING = "DELIVERING",

  // Заказ доставлен.
  DELIVERED = "DELIVERED",

  // Заказ отменен
  CANCELED = "CANCELED",

  // Заказ выполнен
  DONE = "DONE",
}
