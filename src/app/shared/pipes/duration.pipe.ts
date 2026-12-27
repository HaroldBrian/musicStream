import { Pipe, PipeTransform } from '@angular/core';

/** Affiche des secondes : « 3:05 » par défaut, « 1h 12min » avec le format 'long'. */
@Pipe({ name: 'duration' })
export class DurationPipe implements PipeTransform {
  transform(seconds: number | null | undefined, format: 'short' | 'long' = 'short'): string {
    const total = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds!)) : 0;

    if (format === 'long') {
      const hours = Math.floor(total / 3600);
      const minutes = Math.floor((total % 3600) / 60);
      return hours > 0 ? `${hours}h ${minutes}min` : `${minutes}min`;
    }

    return `${Math.floor(total / 60)}:${(total % 60).toString().padStart(2, '0')}`;
  }
}
