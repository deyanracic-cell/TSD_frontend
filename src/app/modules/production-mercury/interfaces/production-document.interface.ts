import { ApiBaseResponse } from "app/modules/shared/models/api.model";
import { ProductionDocumentRow } from "./production-row.interface";

export interface ProductionDocument extends ApiBaseResponse {
  number?: string;
  date?: string;
  status?: string;
  rows?: ProductionDocumentRow[];
}
