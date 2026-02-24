export interface ProductionDocumentRow {
  number: string;
  date: string;
  pallet: string;
  quantity: number;
  wares: {
    code: string;
    barcode: string;
    name: string;
  };
  unit: {
    name: string;
    ratio: number;
  };
}
