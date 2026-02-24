import { async, ComponentFixture, TestBed } from "@angular/core/testing";

import { WorkshopAccountingComponent } from "./workshop-accounting.component";

describe("WorkshopAccountingComponent", () => {
  let component: WorkshopAccountingComponent;
  let fixture: ComponentFixture<WorkshopAccountingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [WorkshopAccountingComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WorkshopAccountingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });
});
