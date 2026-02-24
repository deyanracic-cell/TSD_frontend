import { ApiBaseResponse } from "app/modules/shared/models/api.model";

export interface PickingZone {
  taken: boolean;
  id: string;
  racks: Rack[];
  segments: Segment[];
  name: string;
  code: string;
  priority: number;
}

interface Rack {
  name: string;
  code: string;
}

interface Segment {
  name: string;
  code: string;
}


export interface PickingZonesResponse extends ApiBaseResponse {
  data: {
    zones: PickingZone[];
  };
}
