import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { APP_CONSTANTS } from '@core/constants/app.constants';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly snackBar = inject(MatSnackBar);

  success(message: string, duration = APP_CONSTANTS.SNACKBAR_DURATION): void {
    this.snackBar.open(message, 'Close', {
      duration,
      horizontalPosition: 'end',
      verticalPosition: 'bottom',
      panelClass: ['snack-success'],
    });
  }

  error(message: string, duration = APP_CONSTANTS.SNACKBAR_DURATION_LONG): void {
    this.snackBar.open(message, 'Close', {
      duration,
      horizontalPosition: 'end',
      verticalPosition: 'bottom',
      panelClass: ['snack-error'],
    });
  }

  warning(message: string, duration = APP_CONSTANTS.SNACKBAR_DURATION): void {
    this.snackBar.open(message, 'Close', {
      duration,
      horizontalPosition: 'end',
      verticalPosition: 'bottom',
      panelClass: ['snack-warning'],
    });
  }

  info(message: string, duration = APP_CONSTANTS.SNACKBAR_DURATION): void {
    this.snackBar.open(message, 'Close', {
      duration,
      horizontalPosition: 'end',
      verticalPosition: 'bottom',
      panelClass: ['snack-info'],
    });
  }
}
