/** Преобразует строку в булево значение, если это возможно.
 * @param {string} input - строка котора будет преобразована в булево.
 */
export function convertToBoolean(input: string): boolean | undefined {
  try {
      return JSON.parse(input.toLowerCase());
  }
  catch (e) {
      return undefined;
  }
}

/**
 * Возвращает количество дней в месяце года.
 * @param year - год в котором находится месяц.
 * @param month - месяц для которого определяется количество дней.
 * @returns {number} - количество дней месяца.
 */
export function daysInMonth(year: number, month: number): number{
  return new Date(year, month, 0).getDate()
}


/**
 * Упаковывает строку в base64 строку пригодную для отправки в url параметры АПИ 1С.
 * @param value {string} исходная строка
 * @returns {string} строка сконвертированная в base64 с заменой служебных символов.
 */
export function convertToBtoaFor1C(value: string) {
  const replaceObj = {
    "+": "*",
    "/": "-"
  }
  return btoa(value).replace(/[+/]/g, m => replaceObj[m]);
}

/**
   * Определяет наличие в строке символов запрещенных в url адресах REST API 1C.
   * @param s проверяемая строка.
   * @returns true при наличии запрещенных символов, flase в иных случаях.
   */
export function containsForbiddenCharsFor1CUrl(s: string): boolean {
  const gs1 = '\u001D';
  const forbiddenChars = ['+', '*', '=', '/', '<', '>', gs1]

  return (forbiddenChars.filter((char) => s.indexOf(char) >= 0).length > 0);
}

/**
 * Преобразует объект с полями в стиле snake_case в объект с полями в стиле camelCase.
 * @param obj - Исходный объект, который требуется преобразовать.
 * @returns Преобразованный объект с полями в стиле camelCase.
 */
export function camelize(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map((item) => camelize(item));
  } else if (obj !== null && typeof obj === 'object') {
    return Object.keys(obj).reduce((result: any, key: string) => {
      const camelCaseKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
      result[camelCaseKey] = camelize(obj[key]);
      return result;
    }, {});
  }
  return obj;
}

export function scrollTop(): void {
  window.scrollTo(0, 0);
}

/**
 * Получает дату и устанавливает время на начало текущего дня (00:00:00).
 *
 * @param date - Исходная дата, для которой нужно установить начало дня.
 * @returns Новый объект Date с установленным временем начала текущего дня.
 */
export function getStartOfDay(date: Date): Date {
  const currentDate = new Date(date);
  currentDate.setHours(0, 0, 0, 0);

  return currentDate;
}

/**
 * Получает дату и устанавливает время на конец текущего дня (23:59:59).
 *
 * @param date - Исходная дата, для которой нужно установить конец дня.
 * @returns Новый объект Date с установленным временем конца текущего дня.
 */
export function getEndOfDay(date: Date): Date {
  const currentDate = new Date(date);
  currentDate.setHours(23, 59, 59, 999);

  return currentDate;
}

/**
 * Получает дату и устанавливает время на начало текущего месяца (00:00:00, первое число).
 *
 * @param date - Исходная дата, для которой нужно установить начало месяца.
 * @returns Новый объект Date с установленным временем начала текущего месяца.
 */
export function getStartOfMonth(date: Date): Date {
  const currentDate = new Date(date);
  currentDate.setDate(1);
  currentDate.setHours(0, 0, 0, 0);

  return currentDate;
}

/**
 * Получает дату и устанавливает время на конец текущего месяца (23:59:59, последнее число).
 *
 * @param date - Исходная дата, для которой нужно установить конец месяца.
 * @returns Новый объект Date с установленным временем конца текущего месяца.
 */
export function getEndOfMonth(date: Date): Date {
  const currentDate = new Date(date);
  currentDate.setMonth(currentDate.getMonth() + 1, 0);
  currentDate.setHours(23, 59, 59, 999);

  return currentDate;
}

/**
 * Получает текущую зону времени пользователя.
 *
 * @returns - Зона времени пользователя.
 */
export function getCurrentTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

/**
 * Отнимает указанное количество дней от переданной даты.
 *
 * @param date - Исходная дата.
 * @param days - Количество дней, которое нужно отнять.
 * @returns Новый объект Date, представляющий результат вычитания дней.
 */
export function subtractDays(date: Date, days: number): Date {
  const resultDate = new Date(date);
  resultDate.setDate(resultDate.getDate() - days);

  return resultDate;
}

/**
 * Удалить лишние лидирующие символы.
 * @param str строка из которой нужно удалить начальные символы.
 * @param charsToRemove список символов, которые нужно удалить.
 * @returns строка очищенная от лишних символов слева.
 */
export function removeLeadingChars(str: string, charsToRemove: string[]): string {
  const regex = new RegExp(`^[${charsToRemove.join('')}]+`);
  return str.replace(regex, '');
}

export function removeLeadingGS1Char(str: string): string {
  const GS1 = '\u001D';
  if (str.startsWith(GS1)) {
    return str.slice(1);
  }

  return str;
}
