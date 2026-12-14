import { TestBed } from '@angular/core/testing';
import { ReadingList } from './reading-list';

describe('ReadingList', () => {
  let service: ReadingList;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ReadingList);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
