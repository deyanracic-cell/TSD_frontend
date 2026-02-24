import { IshopZoneElementFormModule } from './ishop-zone-element-form.module';

describe('IshopZoneElementFormModule', () => {
  let ishopZoneElementFormModule: IshopZoneElementFormModule;

  beforeEach(() => {
    ishopZoneElementFormModule = new IshopZoneElementFormModule();
  });

  it('should create an instance', () => {
    expect(ishopZoneElementFormModule).toBeTruthy();
  });
});
