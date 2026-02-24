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
  ERROR_NEED_SCAN_SERIAL_NUMBER,
  ERROR_NOT_ALCOMARK,
  ERROR_BOX_FILLED,
  ERROR_BOX_WARES_NOT_ENOUGH,
  ERROR_ADD_ALCKOMARK,
}

export class AlcoholAcceptanceError extends Error {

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
    [typesError.ERROR_WARE_NOT_FOUND_ON_MARK]: "Ошибка добавления марки",
    [typesError.ERROR_NOT_ACTIVE_WARE]: "Отсканируйте товар!",
    [typesError.ERROR_NEED_SCAN_SERIAL_NUMBER]: "Отсканируйте серийный номер!",
    [typesError.ERROR_NOT_ALCOMARK]: "Отсканируйте Алкомарку!",
    [typesError.ERROR_BOX_FILLED]: "Коробка заполнена!",
    [typesError.ERROR_BOX_WARES_NOT_ENOUGH]: "Пересканируйте товары в коробке",
    [typesError.ERROR_ADD_ALCKOMARK]: "Ошибка добавления серийного номера! Акцизная марка привязана к упаковке! Обратитесь к оператору"
  }

  constructor(code) {
    super();
    this.code = code;
    this.message = this._messages[code]
  }
}