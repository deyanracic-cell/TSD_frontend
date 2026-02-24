import { PositionReconciliationModule } from './position-reconciliation.module';

describe('PositionReconciliationModule', () => {
  let positionReconciliationModule: PositionReconciliationModule;

  beforeEach(() => {
    positionReconciliationModule = new PositionReconciliationModule();
  });

  it('should create an instance', () => {
    expect(positionReconciliationModule).toBeTruthy();
  });
});
