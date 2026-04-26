import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Trip } from '../models/trip.model';

@Injectable({
  providedIn: 'root',
})
export class TripDataService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/api/trips';

  getTrips(): Observable<Trip[]> {
    return this.http
      .get<Trip[]>(this.apiUrl)
      .pipe(map((trips) => trips.map((trip) => new Trip(trip))));
  }

  getTrip(code: string): Observable<Trip> {
    return this.http
      .get<Trip>(`${this.apiUrl}/${encodeURIComponent(code)}`)
      .pipe(map((trip) => new Trip(trip)));
  }

  addTrip(trip: Trip): Observable<Trip> {
    return this.http
      .post<Trip>(this.apiUrl, this.createPayload(trip))
      .pipe(map((createdTrip) => new Trip(createdTrip)));
  }

  updateTrip(code: string, trip: Trip): Observable<Trip> {
    return this.http
      .put<Trip>(`${this.apiUrl}/${encodeURIComponent(code)}`, this.createPayload(trip))
      .pipe(map((updatedTrip) => new Trip(updatedTrip)));
  }

  deleteTrip(code: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${encodeURIComponent(code)}`);
  }

  private createPayload(trip: Trip) {
    return {
      order: trip.order,
      code: trip.code,
      name: trip.name,
      image: trip.image,
      alt: trip.alt,
      date: trip.date,
      summary: trip.summary,
      description: trip.description,
      details: trip.details,
    };
  }
}
