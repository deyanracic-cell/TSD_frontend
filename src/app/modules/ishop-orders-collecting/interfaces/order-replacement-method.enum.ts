export enum OrderReplacementMethod {
    CALL_OTHERWISE_REPLACE = "CALL_OTHERWISE_REPLACE", // Позвонить. Подобрать замену, если не дозвонились.
    CALL_OTHERWISE_REMOVE = "CALL_OTHERWISE_REMOVE", // Позвонить. Убрать из заказа, если не дозвонились.
    REPLACE = "REPLACE", // Не звонить. Подобрать замену.
    REMOVE = "REMOVE" // Не звонить. Убрать из заказа
}

const replacementMethodDescriptions: { [key: string]: string } = {
    CALL_OTHERWISE_REPLACE: 'Позвонить. Подобрать замену, если не дозвонились.',
    CALL_OTHERWISE_REMOVE: 'Позвонить. Убрать из заказа, если не дозвонились.',
    REPLACE: 'Не звонить. Подобрать замену.',
    REMOVE: 'Не звонить. Убрать из заказа'
};

/**
 * Функция возвращает описание метода замены заказа.
 * @param method Метод замены заказа.
 * @returns Описание метода замены заказа.
 */
export function getReplacementMethodDescription(method: OrderReplacementMethod): string {
    return replacementMethodDescriptions[method] || '';
}
