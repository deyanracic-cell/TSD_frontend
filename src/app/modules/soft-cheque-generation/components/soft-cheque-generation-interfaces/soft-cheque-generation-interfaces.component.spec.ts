import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SoftChequeGenerationInterfacesComponent } from './soft-cheque-generation-interfaces.component';

describe('SoftChequeGenerationInterfacesComponent', () => {
  let component: SoftChequeGenerationInterfacesComponent;
  let fixture: ComponentFixture<SoftChequeGenerationInterfacesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SoftChequeGenerationInterfacesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SoftChequeGenerationInterfacesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
