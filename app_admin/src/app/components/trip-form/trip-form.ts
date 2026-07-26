
import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Trip } from '../../models/trip.model';
import { TripDataService } from '../../services/trip-data';

@Component({
  selector: 'app-trip-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './trip-form.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './trip-form.css',
})
export class TripForm implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly tripService = inject(TripDataService);

  protected readonly form = this.formBuilder.nonNullable.group({
    order: [1, [Validators.required, Validators.min(1)]],
    code: ['', [Validators.required]],
    name: ['', [Validators.required]],
    image: ['reef1.jpg', [Validators.required]],
    alt: ['', [Validators.required]],
    date: ['', [Validators.required]],
    summary: ['', [Validators.required, Validators.maxLength(180)]],
    description: ['', [Validators.required]],
    details: ['', [Validators.required]],
  });

  protected loading = false;
  protected saving = false;
  protected errorMessage = '';
  protected tripCode = '';
  protected isEditMode = false;

  ngOnInit(): void {
    const tripCode = this.route.snapshot.paramMap.get('tripCode');

    if (!tripCode) {
      return;
    }

    this.isEditMode = true;
    this.tripCode = tripCode;
    this.loading = true;

    this.tripService.getTrip(tripCode).subscribe({
      next: (trip) => {
        this.form.patchValue({
          order: trip.order,
          code: trip.code,
          name: trip.name,
          image: trip.image,
          alt: trip.alt,
          date: trip.date,
          summary: trip.summary,
          description: trip.description,
          details: trip.details,
        });
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage =
          error?.status === 401
            ? 'Please sign in to edit this trip.'
            : 'Trip data could not be loaded.';
        this.loading = false;
      },
    });
  }

  protected get pageTitle() {
    return this.isEditMode ? 'Edit Trip' : 'Add a Trip';
  }

  protected get submitLabel() {
    return this.isEditMode ? 'Save Changes' : 'Create Trip';
  }

  protected onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.errorMessage = '';
    const trip = new Trip(this.form.getRawValue());

    const request = this.isEditMode
      ? this.tripService.updateTrip(this.tripCode, trip)
      : this.tripService.addTrip(trip);

    request.subscribe({
      next: () => {
        this.router.navigate(['/trips'], {
          queryParams: {
            status: this.isEditMode ? 'updated' : 'created',
          },
        });
      },
      error: (error) => {
        this.errorMessage =
          error?.status === 401
            ? 'Please sign in again before saving trip changes.'
            : error?.error?.message ?? 'Trip changes could not be saved right now.';
        this.saving = false;
      },
    });
  }
}
