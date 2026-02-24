import { BoxManagementModule } from './box-management.module';

describe('BoxManagementModule', () => {
  let boxManagementModule: BoxManagementModule;

  beforeEach(() => {
    boxManagementModule = new BoxManagementModule();
  });

  it('should create an instance', () => {
    expect(boxManagementModule).toBeTruthy();
  });
});
