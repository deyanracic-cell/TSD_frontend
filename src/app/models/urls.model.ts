import {Injectable} from '@angular/core';

@Injectable()
/**
 * Класс урлов для Django REST.
 */
export class UrlModels {
  // строка для обозначение префикса сервиса 1С

  public static service1c = 'service1c';

  public static cua = 'cua';

  public static discount = 'discount/hms';

  public static docs = 'docs';
  public static erp_test= 'GoodsOfPlan/V1';

  /**
   * Логин в 1С.
   * @type {RegExp}
   */
  public static login: string = UrlModels.service1c + '/user/auth/:qrcode';

  /**
   * Логин в api
   */
  public static apiHmsAuth = '/api/hms-auth';
  public static apiHmsAuthUser = UrlModels.apiHmsAuth + '/user';
  public static apiHmsAuthStartSession = UrlModels.apiHmsAuth + '/start-session';
  public static apiHmsAuthEndSession = UrlModels.apiHmsAuth + '/end-session';
  /**
   * Возвращает список заданий доступных пользователю из 1С.
   * @type {RegExp}
   */
  public static userTaskTypes: string = UrlModels.service1c + '/tasks/types/:user_id';
  public static GetRemainingFromErp: string = UrlModels.erp_test + '/rest';

  /**
   * Возвращает список сегментов из 1С.
   * @type {RegExp}
   */
  public static segmentTask: string = UrlModels.service1c + '/user/segments/:user_id';

  /**
   * Возвращает возвращает активное задание Инвентаризации.
   * @type {RegExp}
   */
  public static inventoryTask: string = UrlModels.service1c + '/docs/task/?userid={user_id}&type={type}';

  /**
   * Урл для забора данных о товаре из автозаказа.
   * @type {String}
   */
  public static parametersWaresInfo = UrlModels.service1c + '/product/planogram/shelfparameters/';
  public static aorderWaresInfoOld = 'aorder/getwaresinfo';
  public static promo = 'service1c/wares/{barcode}/promo';
  public static rest = 'service1c/wares/{barcode}/rest';
  public static sales = 'service1c/wares/{barcode}/sales';

  /**
   * wares-info.component использует это дерьмо
   * @type {string}
   */
  public static wares: string = UrlModels.service1c + '/refill/wares/:controller';

  /**
   * урл для wares, который делает что-то другое, но в 1С все очень плохо
   * @type {string}
   */
  public static wares_rest_site: string = UrlModels.service1c + '/rest/site/:controller';

  /**
   * Отправка данных для планограммы
   * @type {string}
   */
  public static waresPlanogramParameters: string = UrlModels.service1c + '/product/planogram/parametrs';

  /**
   * Узнать у Светы
   * @type {String}
   */
  public static apiEmployee = 'api/employee';

  /**
   * Информация о товаре для покупателя.
   * @type {String}
   */
  public static apiBuyerInfo = 'api/buyer-info/{barcode}';

  // TODO доделать позже, когда разберусь куда он ходит
  public static apiCheckBarcode = 'site/samelevel/:barcode';

  /**
   * Урл для обработки запросов с местоположениями и паллетами.
   * @type {String}
   */
  public static apiMpAndPallets: string = UrlModels.service1c + '/mp/samelevel/{barcode}';

  /**
   * Урл для работы с паллетами.
   * @type {String}
   */
  public static apiPallet: string = UrlModels.service1c + '/pallet/:controller';

  /**
   * Урл для работы с корзиной паллет в 1С.
   * @type {String}
   */
  public static apiTrashBin: string = UrlModels.service1c + '/mp/basket/:controller';

  /**
   * Урл для работы с кассами.
   * @type {String}
   */
  public static apiCashboxCheck: string = UrlModels.service1c + '/tasks/cashbox/statuscheck/:controller';

  /**
   * Урл забирает из джанго количество касс на магазине
   * @type {string}
   */
  public static apiCashboxAmount = 'api/cashbox/amount';

  /**
   * Урл возвращает штрихкод, его тип и краткую информацию.
   * @type {string}
   */
  public static apiBarcodeInfo: string = UrlModels.service1c + '/barcodeinfo/{barcode}';

  /**
   * Урл для добавления марок и номенклатуры в документ алкогольной
   * инвентаризации.
   * @type {string}
   */
  public static apiAlcoholInventory: string = UrlModels.service1c + '/task/alcomark/:controller';

  /**
   * Урл возвращает название магазина.
   * @type {string}
   */
  public static apiShopName = 'api/shop/name';

  /**
   * Урл для получения настроек магазина из 1С.
   * @type {string}
   */
  public static apiShopSettings: string = UrlModels.service1c + '/shop';
  // public static apiShopSettings: string = 'api/shop';

  /**
   * Урл для методов работы с заданиями.
   * @type {string}
   */
  public static newApiTasks: string = UrlModels.service1c + '/task/:controller';


  public static getActiveTask: string = UrlModels.service1c + '/' + UrlModels.docs + '/task/';
  public static workToDocument: string = UrlModels.service1c + '/' + UrlModels.docs + '/task/{taskid}/wares';
  public static sendDocument: string = UrlModels.service1c + '/' + UrlModels.docs + '/task/{taskid}';

  /**
   * Урл для работы с паллетами заданий
   */
  static apiPalletTask: string = UrlModels.service1c + '/task/pallet/:controller';

  /**
   * Урл для работы с таблицей товаров.
   * @type {string}
   */
  public static apiWares: string = UrlModels.service1c + '/task/wares/:controller';

  /**
   * Урл для работы с таблицей товаров.
   * @type {string}
   */
  public static apiSaveTime: string = UrlModels.service1c + '/task/attribute/{taskid}';

  /**
   * Урл возвращает список касс с магазина.
   * @type {string}
   */
  public static apiCashboxes: string = UrlModels.service1c + '/cashbox/all';

  /**
   * Урл для работы с товарами на паллетах.
   * @type {string}
   */
  public static apiWorkWithPallet: string = UrlModels.service1c + '/pallet/wareschange/';

  /**
   * Метод создает паллету в 1С
   * @type {string}
   */
  public static apiCreatePallet: string = UrlModels.service1c + '/pallet/create';

  /**
   * Перемещение товара с паллеты на полку.
   * @type {string}
   */
  public static apiWaresPallet: string = UrlModels.service1c + '/mp/wareschange';

  /**
   * Урл для работы с отборкой товара
   * @type {string}
   */
  public static apiPickingGoods: string = UrlModels.service1c + '/order/wares/:controller';

  /**
   * Урл для работы с перемещением паллет в одном ряду.
   * @type {string}
   */
  public static apiMovePalletInARow: string = UrlModels.service1c + '/mp/pallet/series';

  /**
   * Урл для получения списка паллет в ряду.
   * @type {string}
   */
  public static apiViewPalletsInARow: string = UrlModels.service1c + '/mp/pallets/info/{barcode}';

  /**
   * Урл для перемещения паллеты на определенное место в ряду
   * @type {string}
   */
  public static apiMovePalletInARowSingle: string = UrlModels.service1c + '/mp/pallet/move';

  /**
   * Урл для получения шк паллеты места продажи.
   */
  public static urlGetPalletBarcodeOfSideSale: string = UrlModels.service1c + '/mp/pallet/rack';

  /**
   * Урл для поиска виртуальной паллеты-корзины.
   * @type {string}
   */
  public static apiGetPalletTrashbin = UrlModels.service1c + '/order/pallet/basket';
  /**
   * TODO переделать с верхним
   * @type {string}
   */
  public static apiGetPalletNew = UrlModels.service1c + '/order/pallet/new';

  // *******************************************************************//
  // ==> сервисы, которые нужны для работы Светеных интерфейсов //
  // *******************************************************************//

  /**
   * Запрос через базу СКУДа.
   * @type {string}
   */
  public static apiWorkersInfoSkud = 'api/workers-info/getskud';

  /**
   * Прямой запрос к 1С для СКУДа.
   * @type {string}
   */
  public static apiWorkersInfo1c: string = UrlModels.service1c + '/employees/active/{user_id}';
  // public static apiWorkersInfo1c: string = 'api/workers-info/get1c';

  public static ShopAccountingWorkShops: string = UrlModels.service1c + '/docs/productionPlans/Workshops/'
  public static ShopAccountingProductPlans: string = UrlModels.service1c + '/docs/productionPlans/'
  public static ShopAccountingProductPlanDetail: string = UrlModels.service1c + '/docs/productionPlans/'
  public static ContainersList: string = UrlModels.service1c + '/docs/productionPlans/ReleaseContainer?waresid='
  public static WeigthShopAccounting: string = UrlModels.service1c + '/weight/{idpad}'
  public static ReleaseReflections: string = UrlModels.service1c + '/docs/releasePlans/'

  /* Урл для получение и отображение данных о подработках
*/
  public static postSideJod: string = UrlModels.service1c + '/sidejob';
  public static getSideJod: string = UrlModels.service1c + '/sidejob';
  /**
   * Урл для получения списка направлений приязанных к сотруднику в 1С
   * @type {string}
   */
  public static apiTimeBank: string = UrlModels.service1c + '/employees/timebank/{direction_code}/{date}';
  /**
   * Интерфейс урла для работы с табличной частью в СКУД-связном интерфейсе
   * @type {string}
   */
  public static apiTrackingTable1c: string = UrlModels.service1c + '/employees/worktime/fact/{user_id}/{day}/{directions}';
  // public static apiTrackingTable1c:string = 'api/workers-tracking/get1c';

  /**
   * Интерфейс для работы с таблицей через запросы на СКУД
   * @type {string}
   */
  public static apiTrackingTableSKUD = 'api/workers-tracking/getskud';

  /**
   * Интерфейс для изменения данных в СКУД
   * @type {string}
   */
  public static apiSendConformation = 'api/skud/send-confirmation';

  /**
   *
   * @type {string}
   */
  public static apiTable = 'api/workers-tracking/:controller';

  /**
   * Урл для записи прокси кард в 1С
   * @type {string}
   */
  public static apiProxy: string = UrlModels.service1c + '/employee/proxy/change';

  /**
   * Урл для работы с рабочим временем сотрудников в 1С
   * @type {string}
   */
  public static apiTimeTypes: string = UrlModels.service1c + '/employees/worktime/timetypes';
  /**
   * Урл забирает перечень зон на магазине из 1С
   * @type {string}
   */
  public static apiZones: string = UrlModels.service1c + '/skud/zones';
  public static apiConnected: string = UrlModels.service1c + '/skud/connected';

  public static apiSetWaresInfo$ = 'aorder/setwaresinfo';
  /**
   =======
   public static apiSetWaresInfo$ = '/KURS/API/setwaresinfo';
   /**
   >>>>>>> bf58f775b98d9c004df5ad4255a344bbce239a40
   * Урл для получения списка направлений приязанных к сотруднику в 1С
   * @type {string}
   */
  public static apiDirections: string = UrlModels.service1c + '/employees/worktime/directions/{user_id}';
  /**
   * Урл для получения списка расхождений в 1С
   * @type {string}
   */
  public static apiDeviations: string = UrlModels.service1c + '/employees/worktime/deviations';

  /**
   * Запрос через СКУД о всех перемещениях сотрудника за период
   * @type {string}
   */
  public static apiListComeLeaveSkud = 'api/workers-tracking/skudperiodevents';

  /* АПИ скуда */
  public static apiSkud = 'api/skud';

  /* получение часов скуда для табеля */
  public static apiSkudGetHoursForDirection = UrlModels.apiSkud + '/get-hours-for-direction';
  /* получение часов скуда для табеля */
  public static apiSkudAutocomplete = UrlModels.apiSkud + '/autocomplete';

  // *******************************************************************//
  // ==> сервисы, которые нужны для работы Светеных интерфейсов //
  // *******************************************************************//

  /**
   * Урл устанавливает параметры автозаказа
   * @type {string}
   */
  public static aorderSetWaresInfo = 'aorder/setwaresinfo';

  /**
   * Урл для получения списка направлений приязанных к сотруднику в 1С
   * @type {string}
   */
  // public static apiDirections: string = UrlModels.service1c + '/employees/worktime/directions/{user_id}';
  // Данные с касс за сегодня по текущему магазину
  // public static apiDirections: string = UrlModels.service1c + '/employees/worktime/directions/{user_id}';

  /**
   * Запрос CUA.
   * @type {string}
   */
  public static apiStorageCapacity = UrlModels.cua + '/storage/space';
  // public static apiStorageCapacity = UrlModels.cua + '/storage/space/{shop}/{segment}';

  public static apiFamilyInfo = UrlModels.cua + '/family/detail/{shop}/{family}';

  public static apiSegmentInfo = UrlModels.cua + '/segment/detail/{shop}/{segment}';

  // Проверка шаблона принтера
  public static apiCheckPrinter = UrlModels.service1c + '/docs/PriceTagPrint/TemplatePrintingCapability';
  // Данные с касс за сегодня по текущему магазину
  public static apiSaleToday = '/api/saletoday';
  // Данные с касс за сегодня по всем магазинам
  public static apiShopReportToday = '/api/shopstoday';
  // Данные по текущему магазину - продажи, оборот, чеки... за определенную дату
  public static apiSaleReport = '/api/salereport';
  // Данные по всем сегментам, доступным пользователю за определенную дату
  public static apiSegmentRating = '/api/salereport/segmentrating';
  // Список сегментов пользователя
  public static apiSegment = UrlModels.service1c + '/user/segments/{user_id}';
  // Данные по трудозатратам
  public static apiLabor = UrlModels.service1c + '/employees/worktime/stream/{direct_code/date}';
  // Список всех магазинов
  public static apiGetShopsList = UrlModels.service1c + '/shops?onlySetOlap=true';
  // Данные по магазину и сегменту за период
  public static apiShopReport = '/api/shopreport';
  // Данные по магазину и всем сегментам за период
  public static apiTotalShopReport = '/api/totalshopreport';
  // Данные по всем магазинам за сегодня - количество чеков и ТО
  public static apiSummaryCashReport = '/api/allsummarytoday';
  // Количество чеков и ТО за сегодня по текущему магазину
  public static apiSummaryCash = '/api/singlesummarytoday';
  // Возвращает день в прошлом году, соответствующий выбранному
  public static apiGetDay = '/api/getday';
  //  Возвращает список всех сегментов магазина
  public static apiGetSegmentsList = UrlModels.service1c + '/segments';
  // Вносит список сегментов в базу sqlite
  public static apiSetSegments = 'api/insertsegments';
  // Возвращает список сегментов из базы sqlite
  public static apiGetSegments = 'api/getsegmentsfromsqlite';
  // Возвращает какой процент от плана по товарообороту должен быть выполнен к определенному времени и дню недели
  public static apiGetPlanExecution = 'api/getplanexecution';

  public static apiCurrentDataCashier = 'api/';
  // Возвращает товарооборот по сегментам конкретного магазина. Если магазин не выбран - возвращает по сети.
  public static apiGetSumBySegments = 'api/getsumbysegments';
  // Проверяет двухфакторную авторизацию
  public static apiGetTwoFA = 'api/gettwofa';
  // Отправляет смс с двухфакторной авторизацией
  public static apiSendTwoFA = 'api/sendtwofa';
  //  Возвращает данные по собственным торговым маркам
  public static apiGetTrademarkData = 'api/gettrademarkdata';
  //  Возвращает список собственных торговых марок
  public static apiGetTrademarkList = 'api/gettrademarklist';
  //  Возвращает список сегментов по направлению
  public static apiGetSegmentsByMainstream = UrlModels.service1c + '/direction/segments/{mainstream}';
  //  Возвращает список контрагентов, по которым есть необработанные документы для приемки.
  public static apiGetPartnersList = UrlModels.service1c + '/receipt/partners';
  // Возвращает список документов контрагента, по которым можно провести приемку товара (контроль отгрузки)
  public static apiGetDocumentsList = UrlModels.service1c + '/receipt/partners/{PartnerCode}/docs';
  // Создает новое задание контроля отгрузки и возвращает его данные.
  public static apiMakeNewTaskShip = UrlModels.service1c + '/docs/task';
  // Отменяет выполнение задания
  public static apiCancelTask = UrlModels.service1c + '/docs/task/{guid}?canceltask=true';
  // Фиксируют приемку (контроль отгрузки) переданного количества товара по заданию.
  public static apiAddProdToTask = UrlModels.service1c + '/docs/task/{taskId}/wares';
  // Изменяет статус задания.
  public static apiChangeTaskStatus = UrlModels.service1c + '/docs/task/{taskId}/status';
  // Возвращает данные по всем товарам принимаемым, в рамках текущего задания, с указанием количества принятого и принимаемого товара.
  public static apiGetProductsByTask = UrlModels.service1c + '/docs/task/{taskId}/wares';
  // Возвращает информацию о состоянии приемки товара по указанному контрагенту.
  public static apiGetActiveTasks = UrlModels.service1c + '/receipt/partners/{КодКонтрагента}/status';
  // Удаляет товар(ы) из задания. Если код не задан - будут удалены все товары задания;
  public static apiDeleteGood = UrlModels.service1c + '/docs/task/{taskId}/wares';
  // Удаляет запись по товару из таблицы товаров задания.
  public static apiDeleteWaresFromTask = UrlModels.service1c + '/task/wares/del';
  // Удаление товара из новой инвентаризации паллет.
  public static apiDeleteWaresFromInventory = UrlModels.service1c + '/docs/recalculation/guid/wares/waresCode';
  // Проверка, возможно ли добавить товар в задание
  public static apiCheckAddWaresToTask = UrlModels.service1c + '/docs/recalculation/{guid}/wares/check/{waresCode}';
  // 	Возвращает список частично принятого товара, по которому есть марки без указания серийных номеров
  public static apiGetPartlyAccepted = UrlModels.service1c + '/docs/task/{guid}/wares/acceptedPartially';
  // 	Возвращает данные обрабатываемых документов, которые можно завершить. Для этих документов активно только текущие задание.
  public static apiGetDocumentsToClose = UrlModels.service1c + '/docs/task/{taskId}/docsForClose';
  // 	Возвращает данные обрабатываемых документов, которые можно завершить. Для этих документов активно только текущие задание.
  public static apiChangeDocumentStatus = UrlModels.service1c + '/docs/{documentType}/{shipmentGuid}/status';
  /**
   * Получить данные серийного номера
   */
  public static apiGetInfoFromSerial = UrlModels.service1c + '/docs/task/{taskId}/docs/series/{serialNumber}'
  /**
   * Изменить статус документа контроль отгрузки
   */
  public static apiChangeStatusDocShipmentControl = UrlModels.service1c + '/docs/shipment/{shipmentGuid}/status';
  // 	Возвращает список документов, по которым требуется проведение контроля отгрузки или приемки
  public static apiGetAcceptanceDocuments = UrlModels.service1c + '/receipt/docs';
  // Получить документы для завершения в приемке
  public static apiDocsReceiptForClose = UrlModels.service1c + '/docs/order/{guid}/status';
  // Возвращает даты производства выбранного товара в обрабатываемом задании по штрихкоду и номеру задания
  public static apiGetProductManufacturingDates = UrlModels.service1c + '/docs/task/{guid}/wares/{waresCode}/datesOfManufacture';
  // Возвращает даты производства выбранного товара в обрабатываемом задании по датаматриксу
  public static apiGetProductManufacturingDatesByMatrix = UrlModels.service1c + '/docs/task/{guid}/docs/series/{data_matrix}';
  // Возвращает даты производства выбранного товара в обрабатываемом задании по марке
  public static apiGetProductManufacturingDatesByMark = UrlModels.service1c + '/docs/task/{guid}/docs/marks/{marks}';
  // Возвращает даты производства выбранного товара в обрабатываемом задании по датаматриксу
  public static apiPrintDifferences = UrlModels.service1c + '/docs/shipment/{guid}/print/divergence';
  // Изменяет статус приемки заказа с указанным guid.
  public static apiChangeStatusDoc = UrlModels.service1c + '/docs/order/{guid}/status';
  // Создание паллеты по указанному штрихкоду
  public static apiCreatePalletByCode = UrlModels.service1c + '/pallets';
  // Печать этикеток паллет
  public static apiPrintPalletsLabel = UrlModels.service1c + '/pallets/print';
  // Печать этикеток паллет
  public static apiPrintLabels = UrlModels.service1c + '/print';
  // Печать этикеток паллет
  public static apiGetNotAcceptedAlcohol = UrlModels.service1c + '/docs/task/{guid}/wares/{waresCode}/notAcceptedSeries';

  // Отправить все товары которые есть в коробке
  public static apiSendAlcoInBox = UrlModels.service1c + '/docs/task/{guid}/box';
  /**
   * Получить дату производства для товара
   * {taskId} <=> ID Задачи
   * {wareCode} <=> Код товара
   */
  public static apiGetDateOfManufcture = UrlModels.service1c + '/docs/task/{taskId}/wares/{wareCode}/datesOfManufacture';

  // api для модуля picking-goods-api (отборка)
  public static apiPickingGoodsApi = '/api/picking-good';
  // Возвращает активные задания
  public static apiPickingGoodsApiActiveTask = UrlModels.apiPickingGoodsApi + '/active-task';
  // Находит задачу на отборку
  public static apiPickingGoodsApiCreateTask = UrlModels.apiPickingGoodsApi + '/create-task';
  // Перейти к следующей паллете
  public static apiPickingGoodsApiNext = UrlModels.apiPickingGoodsApi + '/next';
  // Переместить товар
  public static apiPickingGoodsApiRelocateWare = UrlModels.apiPickingGoodsApi + '/relocate-ware';
  // Завершить задачу
  public static apiPickingGoodsApiCloseTask = UrlModels.apiPickingGoodsApi + '/close-task';
  // Создать новый виртуальный паллет
  public static apiPickingGoodsApiNewVirtualPallet = UrlModels.apiPickingGoodsApi + '/new-virtual-pallet';
  // Паллет отсутствует
  public static apiPickingGoodsApiNotPallet = UrlModels.apiPickingGoodsApi + '/not-pallet';
  // Не хватает товара на паллете
  public static apiPickingGoodsApiNotEnoughWare = UrlModels.apiPickingGoodsApi + '/not-enough-ware';
  // Удалить товар из заказа
  public static apiPickingGoodsApiRemoveWare = UrlModels.apiPickingGoodsApi + '/remove-ware';
  // Переместить товар на другую паллету
  public static apiPickingGoodsApiRelocateWareToPallet = UrlModels.apiPickingGoodsApi + '/relocate-ware-to-pallet';
  // Переместить товары
  public static apiPickingGoodsApiWaresAction = UrlModels.apiPickingGoodsApi + '/wares-action';
  // Приостановить отборку
  public static apiPickingGoodsApiPause = UrlModels.apiPickingGoodsApi + '/pause';
  // Восстановить отборку
  public static apiPickingGoodsApiResume = UrlModels.apiPickingGoodsApi + '/resume';
  // Очистить кеш отборки
  public static apiPickingGoodsApiClearCache = UrlModels.apiPickingGoodsApi + '/update-cache';


  // Создание документа ПГП
  public static apiProduction = UrlModels.service1c + '/production';
  // Получить внутренние заказы
  public static apiGetInternalOrders = UrlModels.service1c + '/order/internal/{date}';
  // Пополнение
  // Возвращает строки к пополнению.
  public static apiGetPopolnenieData = UrlModels.service1c + '/docs/TaskReplenishment';
  // Выбрать новый товар к пополнению
  public static apiSelectNewRow = UrlModels.service1c + '/docs/replenishment/{guid}/rows';
  // СОздание маршрута
  public static apiGetRoute = UrlModels.service1c + '/docs/taskReplenishment/route?userid={userId}';
  // Установление следующего статуса заданию
  public static apiNextTaskStatus = UrlModels.service1c + '/docs/ task/{taskGuid}?nextstatus=true';
  // Установление следующего статуса заданию
  public static apiDeleteRow = UrlModels.service1c + '/docs/replenishment/{guid}/wares/{barcode}';
  // Получение направлений (get: userid)
  public static apiReplenishmentDirections = UrlModels.service1c + '/docs/TaskReplenishment/Directions'

  // Интерфейсы для задачи ПГП (Меркурий)
  static pgpDocument = UrlModels.service1c + `/production/active`;
  static pgpActiveDocument = (user_id: string, flag: boolean) => UrlModels.pgpDocument + `/${user_id}?mercury=${flag}`;

  /**
   * https://confluence.dv-nevada.ru/pages/viewpage.action?pageId=23889152
   */
    // Получение списка документов Задании
  public static apiGetTaskUser = UrlModels.service1c + '/docs/task';
  // Получить данные задания (guid - идентификатор задания)
  public static apiGetTaskUserData = UrlModels.service1c + '/docs/task/{guid}';


  // Получает время с сервера CUA
  public static apiCuaGetServerTime = UrlModels.cua + '/servertime';
  // Получение семей по категории товара или по нескольким через запятую
  public static apiCuaGetFamilyByCategory = UrlModels.cua + '/category/detail/{shopId}/{categories}';
  // Получение категорий товара по сегменту или по нескольким через запятую
  public static apiCuaGetCategoryBySegment = UrlModels.cua + '/segment/detail/{shopId}/{segments}';


  // url для api отборки интернет-магазина
  public static apiIshopCollecting = '/api/e-shop';

  // Получить коробки заказа
  public static apiIshopCollectingGetBoxes = UrlModels.apiIshopCollecting + '/get-boxes';
  // Получить завершенные заказы
  public static apiIshopCollectingCompleteOrders = UrlModels.apiIshopCollecting + '/get-complete-orders';
  // Получить подготовленные заказы
  public static apiIshopCollectingPreparedOrders = UrlModels.apiIshopCollecting + '/get-prepared-orders';

  // Скомплектовать заказ
  public static apiIshopCollectingPrepareOrder = UrlModels.apiIshopCollecting + '/prepare-order';
  // Получить чек по отборке
  public static apiIshopCollectingGetCheques = UrlModels.apiIshopCollecting + '/get-cheques';

  // Зоны интернет магазина
  static apiIshopZoneManagement = UrlModels.apiIshopCollecting + '/zone';
  static apiIshopZoneManagementPriority = UrlModels.apiIshopCollecting + '/zone-priority';

  // Управление отборками
  static apiIshopOrdersManagementGetOrders = UrlModels.apiIshopCollecting + '/management-get-orders';
  static apiIshopOrdersManagementDeletePicking = UrlModels.apiIshopCollecting + '/management-delete-picking';


  // coupon-validation
  public static discountCouponRequest = UrlModels.discount + '/confirm-request';
  public static discountCouponResult = UrlModels.discount + '/confirm-result';

  // Задания карщика - перемещение паллеты
  // Создать документ Перемещение Палет
  public static apiMakePalletMoveTask = UrlModels.service1c + '/docs/palletMove/{guid}';
  // Управление заданиями
  public static apiManageTasks = UrlModels.service1c + '/docs/task/{guid}'

  // Создание задания пополнение
  public static apiCreateTaskReplenishment = UrlModels.service1c + '/docs/TaskReplenishment/task';
  // Пополнение товара
  public static apiMakeReplenishment = UrlModels.service1c + '/docs/Replenishment/{guid}/rows';
  // Установка статуса заданию
  public static apiSetTaskStatus = UrlModels.service1c + '/docs/task/{guid}';
  // Добавление товара на тележку
  public static apiReplenishmentCart = UrlModels.service1c + '/docs/Replenishment/{guid}/cart';
  // Получение палет с минимальной датой производства
  public static apiOldestPallet = UrlModels.service1c + '/wares/{barcode}/oldestPallet';

  // Работа с параметрами планограммы
  /*
    GET /product/planogram/parameters/{barcode} - Получение местонахождения товара
    POST /product/planogram/parameters - Установление/редактирование параметров планограммы
    POST /product/planogram/parameters/del - Удаление строки параметров планограммы
   */
  public static apiPlanogramParameters = UrlModels.service1c + '/product/planogram/parameters/';

  /**
   * Отборка алкоголя
   * Возвращает список документов, по которым ожидается приемка товара
   * */
  public static apiAlcoholAcceptanceGetDoc = UrlModels.service1c + '/receipt/docs';

  /**
   * Отборка алкоголя
   * Создает задание сотрудника вида "Приемка товара"
   * @param {
   *     "userId": "15",
          "type": "receipt",
          "docs": [
            {
              "type": "order",
              "guid": "354caa48-8225-11e7-80bf-005056911e7c"
            },
            {
              "type": "order",
              "guid": "25600846-8554-11e7-80bf-005056911e7c"
            }
          ]
        }
   * }
   * type - тип создаваемого задания, (receipt - docs/taskриемка).
   docs - данные обрабатываемых документов.
   docs.type - тип обрабатываемого документа.
   docs.guid - идентфикатор обрабатываемого документа.
   * */
  public static apiAlcoholAcceptanceCreateTask = UrlModels.service1c + '/docs/task';


  /**
   * Отборка алкоголя
   * Производит приемку товара по заданию.
   * @param {
        "userId": "15",
        "palletBarcode": "PFREE0000000039",
        "waresBarcode": "372476",
        "dateOfManufacture": "2018-02-12",
        "waresCount": 1,
        "streamScan": true,
        "alcoMarks": []
    }
    palletBarcode - штрих-код палеты, на которую производится приемка товара.
   waresBarcode - штрих-код или код добавляемого товара.
   dateOfManufacture - дата производства/розлива товара.
   waresCount - количество добавляемого товара.
   streamScan - признак поточного сканирования.
   alcoMarks - список марок добавляемого товара.
   alcoMarks.mark - марка добавляемого товара.
   * */
  public static apiAlcoholAcceptanceAddWare = UrlModels.service1c + '/docs/task/{guid}/wares';

  /**
   * Отборка алкоголя
   * Возвращает список документов, по которым ожидается приемка товара
   * */
  public static apiAlcoholAcceptanceChangeStatusTask = UrlModels.service1c + '/docs/task/{guid}/status';

  /**
   * Получить информацию о задании
   * */
  public static apiAlcoholAcceptanceGetTaskInfo = UrlModels.service1c + '/docs/task/{guid}';

  /* Работа с коробками */
  public static apiBox = UrlModels.service1c + '/box';
  /* Работа с коробкой */
  public static apiBoxBarcode = (barcode: string) => UrlModels.apiBox + '/' + barcode;
  /* Работа с товарами в коробке */
  public static apiBoxBarcodeWares = (barcode: string) => UrlModels.apiBoxBarcode(barcode) + '/wares';

  // Работа с интерфейсами мягких чеков
  static apiSoftChequeGeneration = '/api/soft-cheque-interface';
  static apiSoftChequeGenerationInterfaces = UrlModels.apiSoftChequeGeneration + '/interfaces';
  static apiSoftChequeGenerationInterface = UrlModels.apiSoftChequeGeneration + '/interface';
  static apiSoftChequeGenerationInterfaceAction = UrlModels.apiSoftChequeGenerationInterface + '/action';
  static apiSoftChequeGenerationInterfaceUser = UrlModels.apiSoftChequeGenerationInterface + '/user';
  static apiSoftChequeGenerationInterfaceWare = UrlModels.apiSoftChequeGenerationInterface + '/ware';
  static apiSoftChequeGenerationInterfaceCheque = UrlModels.apiSoftChequeGenerationInterface + '/cheque';
  static apiSoftChequeGenerationInterfaceWareUnit = UrlModels.apiSoftChequeGenerationInterfaceWare + '/unit';
  static apiSoftChequeGenerationUnits = UrlModels.apiSoftChequeGeneration + '/units';

  /* Начало/окончание работы мерчендайзера */
  static apiMerchantControl = UrlModels.service1c + '/merchandiser/control';

  static apiReconciliation = (guid: string) => UrlModels.service1c + '/docs/reconciliation/' + guid;
  static apiReconciliationRows = (guid: string) => UrlModels.service1c + '/docs/reconciliation/' + guid + '/rows';

  static apiShipmentPallet = UrlModels.service1c + '/shipment/pallet';
  static apiShipmentPalletBarcode = (barcode: string) => UrlModels.apiShipmentPallet + '/' + barcode;

  static apiSoftChequePrint = '/api/soft-cheque-print';
  static apiSoftChequePrintCreate = UrlModels.apiSoftChequePrint + '/create';
  static apiSoftChequePrintCheck = UrlModels.apiSoftChequePrint + '/check-printer';

  // Mix pallets
  static getPalletsMix = UrlModels.service1c + '/pallets/mix';
  static palletsDirectionActivation = UrlModels.service1c + '/pallets/direction/activation';
  static palletsDirectionActivated = (barcode: string) => UrlModels.service1c + '/pallets/direction/' + barcode + '/activated';
  static palletsMixDirectionPrint = UrlModels.getPalletsMix + '/direction/print';
  static palletsMixSplit = (barcode: string) => UrlModels.getPalletsMix + '/' + barcode + '/split';
  static getPalletsMixBarcode = (barcode: string) => UrlModels.service1c + '/pallets/mix/' + barcode;

  static printers = UrlModels.service1c + '/printers';

  static apiPrintPriceTag = UrlModels.service1c + '/docs/PriceTagPrint';
  static apiPrintPriceTagQuantityTasks = UrlModels.apiPrintPriceTag + '/QuantityTasks';
  static apiPrintPriceTagActions = UrlModels.apiPrintPriceTag + '/actions';
  static apiPrintPriceTagFilters = UrlModels.apiPrintPriceTag + '/filters';
  static apiPrintPriceTagTemplates = UrlModels.apiPrintPriceTag + '/template';
  static apiPrintPriceTagTemplateByTasks = UrlModels.apiPrintPriceTag + '/templatetask';
  static apiPrintPriceTagPrint = UrlModels.apiPrintPriceTag + '/print';
  static apiPrintPriceTagUserTemplates = UrlModels.apiPrintPriceTag + '/userTemplates';

  // Internal order
  static internalOrder = (guid?: string) => UrlModels.service1c + `/docs/InternalOrder/${guid ? guid : ''}`;

  // Internal Move Production
  static internalMoveProduction = UrlModels.service1c + '/docs/InternalMoveProduction';
  static internalMoveProductionWares = UrlModels.internalMoveProduction + '/Wares/';
  static internalMoveProductionRows = UrlModels.internalMoveProduction + '/Rows';
  static internalMoveProductionPrint = UrlModels.internalMoveProduction + '/Print';
  static internalMoveProductionComplete = (guid: string) => UrlModels.internalMoveProduction + `/${guid}/status`;

  // Internal Move Wares
  static internalMoveWares = UrlModels.service1c + `/docs/InternalMoveWares`;
  static internalMoveWaresAll = UrlModels.internalMoveWares + `/MoveAll`;
  static internalMoveWaresGetRows = (documentGuid: string) => UrlModels.internalMoveWares + `/Rows/${documentGuid}`;
  static internalMoveWaresPutRow = UrlModels.internalMoveWares + `/Rows`;
  static internalMoveWaresPrint = UrlModels.internalMoveWares + `/Print`;
  static internalMoveWaresDocumentStatus = (guid: string) => UrlModels.internalMoveWares + `/${guid}/status`
  static internalMoveWaresChangePallet = (guid: string) => UrlModels.internalMoveWares + `/${guid}/pallet`

  // Перемещения из кладовой в цех
  static movingToWorkshop = UrlModels.service1c + `/docs`;
  static movingToWorkshopwarehouseRequirements = UrlModels.movingToWorkshop + `/storageRequriment`;
  static movingToWorkshopsWorkshops = UrlModels.movingToWorkshopwarehouseRequirements + `/workshops`;
  static movingToWorkshopMovingFromStorage = UrlModels.movingToWorkshop + `/movingFromStorage`;
  static movingToWorkshopWares = UrlModels.movingToWorkshopMovingFromStorage + `/wares`;
  static movingToWorkshopChangeWare = UrlModels.movingToWorkshopMovingFromStorage + `/rows`;
  static movingToWorkshopWareFeedstock = UrlModels.service1c + `/productFeedstock`;
  // Сервисы СУТ (проксирование запроса)
  static sut = UrlModels.service1c + `/sut`;
  static sutWares = UrlModels.sut + `/wares/rest`

  // Проверка гарантии свежести
  static freshCheck = UrlModels.service1c + '/fresh/check';
  static waresLabel = (waresid: string) => UrlModels.service1c + `/wares/${waresid}/label`;
  // Интерфейсы для задачи переработки
  static recyclingCreate = UrlModels.service1c + `/docs/RecyclingBase`;
  static recyclingCheek = (user_id: string) => UrlModels.recyclingCreate + `/${user_id}`;
  static recyclingAdd = UrlModels.recyclingCreate + `/Rows`;
  static recyclingComplet = (guid_id: string) => UrlModels.recyclingCreate + `/${guid_id}`;

  // Приёмка товаров
  static receiptDocs = UrlModels.service1c + `/docs`
  static receiptWares = UrlModels.receiptDocs + `/receiptWares`
  static receiptOrderСonfirmationlist = UrlModels.receiptWares + `/docsadd`;
  static receiptUserTasks = UrlModels.receiptDocs + `/task`
  static receiptPallets = UrlModels.receiptWares + `​/palletsAdd`
  static receiptUserStartTasks = (guid: string) => UrlModels.receiptUserTasks + `/${guid}`
  static receiptUserDocsTasks = (guid: string) => UrlModels.receiptUserTasks + `/${guid}/docs`
  static receiptUserTasksWares = (guid: string) => UrlModels.receiptUserTasks + `/${guid}/wares`
  static receiptUserTasksWaresCheck = (guid: string) => UrlModels.receiptUserTasksWares(guid) + `/check`
  static receiptWareUnitList = (warecode: string) => UrlModels.service1c + `/wares/${warecode}/units`
  static receiptWaresRouteAnomalies = () => UrlModels.receiptWares + `/RouteSheetAnomalies`
  static receiptWaresPrintPallet = () => UrlModels.receiptWares + `/pallets/print`
  /** Причины расхождений приемки. */
  public static reasonsDiscrepancies: string = `${UrlModels.receiptWares}/reasonsDiscrepancies`

  // Уценка второй сорт
  static markdownStartTask = (userid) => UrlModels.service1c + `/docs/task?userid=${userid}`
  static markdownSecondGrade = UrlModels.service1c + `/revaluationSecondGrade`
  static markdownUserCancelTasks = (guid: string) => UrlModels.service1c + `/docs/task/${guid}`
  static markdownGoodsReplacementList = (guid: string) => UrlModels.service1c + `/goods_replacement_list/${guid}`
  static markdownDocWares = (guid: string) => UrlModels.service1c + `/docs/revaluationSecondGrade`
  static markdownAddWare = (guid: string) => UrlModels.service1c + `/docs/revaluationSecondGrade/${guid}/rows`
  static markdownDeleteWare = (guid: string, guidLine: string) => UrlModels.service1c + `/docs/revaluationSecondGrade/${guid}/rows/${guidLine}`
  static markdownTasks = UrlModels.service1c + `/docs/task`
  static markdownTasksDetails = (guid: string) =>  UrlModels.service1c + `/docs/task/${guid}`

  /** Расхождения в товарах приемки по заданию пользователя. */
  public static receiptWaresDiscrepancies = (userid: string, task: string) => `${UrlModels.receiptWares}/discrepancies?userid=${userid}&task=${task}`

  /** Установка причины расхождения приемки по товару. */
  public static setReceiptWaresDiscrepancies = `${UrlModels.receiptWares}/discrepancies`

  // Кейтеринг
  public static catering = `${UrlModels.service1c}/docs/catering`
  public static cateringRows = (guid: string) => `${UrlModels.catering}/${guid}/Rows`

  /** Поулчение поставщиков */
  static apiGetSuppliers = UrlModels.service1c + `/suppliers`
  /** Фиксация поставщика */
  static apiSupplierArrival = UrlModels.apiGetSuppliers + "/arrival"
  /** Поиск заказа по номеру */
  static apiGetOrder = UrlModels.receiptDocs + "/Order"
  /** Получение статусов выполнения фоновых заданий в 1С */
  static jobsStatus = (guid: string): string => UrlModels.service1c + `/jobs/${guid}`

  // *******************************************************************//
  // ==> URL для задания "Пересчет доверительной приемки" //
  // *******************************************************************//
  /** Возварат списка номенклатуры по документу "Пересчет доверительной приемки */
  public static apiRowDoc = UrlModels.service1c + '/docs/receiptRecalculation/RowDoc';
  /** Поиск связанных документов(Задание сотрудника, Пересчет приемки,Подтверждение заказа) по штрихкоду палеты */
  public static apiPalletDoc = UrlModels.service1c + '/docs/receiptRecalculation/PaletDoc';
  /** Добавление строки в документ "Пересчет доверительной приемки */
  public static apiRowAdd = (guid: string) => UrlModels.service1c + `/docs/receiptRecalculation/${guid}/rows`;
  /** Удаление строки в документе "Пересчет доверительной приемки" */
  public static apiRowDel = UrlModels.service1c + '/docs/receiptRecalculation/RowDel';
  /** Получение товара из документов 'Подтверждение заказа'" */
  public static apiWaresReceipt = (guid: string) => UrlModels.service1c + `/docs/receiptRecalculation/ShowWaresReceipt/${guid}`;
}
