
/**
 * Проверяет может ли быть указанная строка штрихкодом товара EAN13.
 * @param barcode проверяемый штрихкод.
 * @returns true, если строка может быть штрихкодом товара.
 */
export function isWareBarcode(barcode: string): boolean {
  const minWareBarcodeLen = 8;
  return (barcode.length >= minWareBarcodeLen && isDigitsOnly(barcode));
}


function isDigitsOnly(str: string) {
  return /^\d+$/.test(str);
}
