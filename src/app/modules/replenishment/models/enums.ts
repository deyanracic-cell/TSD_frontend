export enum Message {
  NO_ADDRESS = 'Адрес Места продажи не задан в реалограмме.',
  NO_TASK = 'На данный товар нет задания на пополнение.',
  NEED_POSITION = 'Для пополнения отсканируйте ШК места продажи.',
  NEED_PALLET = 'Для перемещения на другой паллет отсканируйте ШК паллета',
  HINT_POSITION = '{position} - {rest} / {restPallet}',
  NO_WARE_IN_CART = 'Такого товара нет в тележке',
  CALC_AMOUNT_WRONG = 'Выбрано не верное количество товара',
  MOVE_WARE_TO_PALLET_SUCCESS = 'Товар успешно перемещен на паллет',
  MOVE_WARE_TO_BOX = 'Товар успешно перемещен на коробочное место хранение',
  WRONG_BARCODE = 'Не верный тип штрихкода',
  WARES_IN_CART = 'В тележке еще есть товары',
  NO_PALLET = 'Паллет отсутсвует',
}

export enum ReplenishmentAction {
  empty_pallet = 'EMPTYPALLET',
  full_shelf = 'FULLSHELF',
  replenish = 'REPLENISH',
}
