export enum typesError {
  ERROR_CREATE_PALLET,
  ERROR_ADD_WARE,
  ERROR_TASK_END,
  ERROR_TASK_START,
  ERROR_BARCODE_TYPE,
  ERROR_ABSENTS_WARE_IN_DOC,
  ERROR_ABSENTS_TASK,
  ERROR_EMPTY_BARCODE,
  ERROR_NOT_PALLET,
  ERROR_WARE_NOT_FOUND_ON_MARK,
  ERROR_NOT_ACTIVE_WARE,
  ERROR_NOT_ALCOMARK,
  ERROR_SCAN_SERIAL_NUMBER,
  ERROR_ADD_SERIAL_NUMBER,
  ERROR_NOT_WARES_IN_BOX,
  ERROR_MUST_NOT_DEL_BOX,
}

export class ShipmentControlError extends Error {

  public code: number;

  public _messages = {
    [typesError.ERROR_CREATE_PALLET]: "Ошибка создания паллеты",
    [typesError.ERROR_ADD_WARE]: "Ошибка добавления товара",
    [typesError.ERROR_TASK_END]: "Сначала завершите задачу",
    [typesError.ERROR_TASK_START]: "Сначала возобновите задачу",
    [typesError.ERROR_BARCODE_TYPE]: "Неверный штрих-код",
    [typesError.ERROR_ABSENTS_WARE_IN_DOC]: "Товар не найден в документе",
    [typesError.ERROR_ABSENTS_TASK]: "Задача с таким id отсутсвует",
    [typesError.ERROR_EMPTY_BARCODE]: "Пустой шк",
    [typesError.ERROR_NOT_PALLET]: "Сначала отсканируйте паллет",
    [typesError.ERROR_WARE_NOT_FOUND_ON_MARK]: "У этого товара числится другая марка",
    [typesError.ERROR_NOT_ACTIVE_WARE]: "Отсканируйте товар!",
    [typesError.ERROR_NOT_ALCOMARK]: "Отсканируйте Алкомарку!",
    [typesError.ERROR_SCAN_SERIAL_NUMBER]: "Отсканируйте серийный номер!",
    [typesError.ERROR_ADD_SERIAL_NUMBER]: "У этого товара числится другой серийный номер",
    [typesError.ERROR_NOT_WARES_IN_BOX]: "В коробке нет товаров на добавление",
    [typesError.ERROR_MUST_NOT_DEL_BOX]: "Нельзя удалять товары коробками"
  }

  constructor(code) {
    super();
    this.code = code;
    this.message = this._messages[code]
  }
}