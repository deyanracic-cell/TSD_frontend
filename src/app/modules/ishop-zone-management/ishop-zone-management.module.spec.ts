import { IshopZoneManagementModule } from './ishop-zone-management.module';

describe('IshopZoneManagementModule', () => {
  let ishopZoneManagementModule: IshopZoneManagementModule;

  beforeEach(() => {
    ishopZoneManagementModule = new IshopZoneManagementModule();
  });

  it('should create an instance', () => {
    expect(ishopZoneManagementModule).toBeTruthy();
  });
});
