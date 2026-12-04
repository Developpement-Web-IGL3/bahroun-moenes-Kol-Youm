import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Tracker, TrackerPayload } from '../models/models';
import { TrackerService } from './tracker.service';

describe('TrackerService', () => {
  let service: TrackerService;
  let http: HttpTestingController;

  const tracker: Tracker = {
    id: 1,
    name: 'Eau',
    unit: 'L',
    icon: '💧',
    color: '#0ea5e9',
    category: 'WATER',
    dailyGoal: 2,
    goalType: 'AT_LEAST',
    step: 0.25,
    createdAt: '2026-12-01T10:00:00',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HttpClientTestingModule] });
    service = TestBed.inject(TrackerService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('load() appelle GET /api/trackers et remplit le signal', () => {
    service.load().subscribe();
    const req = http.expectOne('/api/trackers');
    expect(req.request.method).toBe('GET');
    req.flush([tracker]);

    expect(service.trackers()).toEqual([tracker]);
    expect(service.loaded()).toBeTrue();
    expect(service.count()).toBe(1);
  });

  it('load() ne refait pas l\'appel si les données sont déjà chargées', () => {
    service.load().subscribe();
    http.expectOne('/api/trackers').flush([tracker]);

    let result: Tracker[] = [];
    service.load().subscribe((list) => (result = list));
    http.expectNone('/api/trackers');
    expect(result).toEqual([tracker]);
  });

  it('create() envoie un POST et ajoute le suivi à l\'état', () => {
    const { id, createdAt, ...payload } = tracker;
    service.create(payload as TrackerPayload).subscribe();

    const req = http.expectOne('/api/trackers');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.name).toBe('Eau');
    req.flush(tracker);

    expect(service.trackers().length).toBe(1);
    expect(service.getById(1)?.name).toBe('Eau');
  });

  it('update() remplace le suivi modifié', () => {
    service.load().subscribe();
    http.expectOne('/api/trackers').flush([tracker]);

    service.update(1, { ...tracker, dailyGoal: 3 }).subscribe();
    const req = http.expectOne('/api/trackers/1');
    expect(req.request.method).toBe('PUT');
    req.flush({ ...tracker, dailyGoal: 3 });

    expect(service.getById(1)?.dailyGoal).toBe(3);
  });

  it('remove() envoie un DELETE et retire le suivi de l\'état', () => {
    service.load().subscribe();
    http.expectOne('/api/trackers').flush([tracker]);

    service.remove(1).subscribe();
    const req = http.expectOne('/api/trackers/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    expect(service.trackers()).toEqual([]);
  });
});
