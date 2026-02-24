export interface RouterOrderAnalogWare {
  id: string;
  site_info: {
    barcode: string;
    name: string;
  }[];
  guid: string | null;
  code: string;
  name: string;
  balance: number;
  picture: string;
  balance_site: number;
  segment: string;
  sugar_containing: boolean;
  wares_class: string;
  weight: boolean;
  alcohol: boolean;
  compound_alcohol: boolean;
  is_mercury: boolean;
  mpp: number;
  plu: string | null;
  vat: string | null;
  images: string[];
  barcodes: string[];
  marking_type: string | null;
  unit: string | null;
}


