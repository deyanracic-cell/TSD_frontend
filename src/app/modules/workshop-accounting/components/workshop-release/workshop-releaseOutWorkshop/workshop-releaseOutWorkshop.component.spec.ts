import { async, ComponentFixture, TestBed } from "@angular/core/testing";

import { WorkshopReleaseOutWorkshopComponent } from "./workshop-releaseOutWorkshop.component";

describe("WorkshopReleaseProductComponent", () => {
  let component: WorkshopReleaseOutWorkshopComponent;
  let fixture: ComponentFixture<WorkshopReleaseOutWorkshopComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [WorkshopReleaseOutWorkshopComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WorkshopReleaseOutWorkshopComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });
});
