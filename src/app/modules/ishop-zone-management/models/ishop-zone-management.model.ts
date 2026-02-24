class IshopZoneManagementZoneElementModel {
  id?: string;
  name: string;
  code: string;
}

class IshopZoneManagementZoneModel extends IshopZoneManagementZoneElementModel {
  racks: IshopZoneManagementZoneElementModel[] = [];
  segments: IshopZoneManagementZoneElementModel[] = [];
  priority: number;
}
