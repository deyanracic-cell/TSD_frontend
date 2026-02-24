export function checkVirtualPallet(barcode: string) {
  return /^PV\d+$/i.test(barcode);
}
