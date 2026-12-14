import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReadingListFormPage } from './reading-list-form-page';

describe('ReadingListFormPage', () => {
  let component: ReadingListFormPage;
  let fixture: ComponentFixture<ReadingListFormPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReadingListFormPage],
    }).compileComponents();

    fixture = TestBed.createComponent(ReadingListFormPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
