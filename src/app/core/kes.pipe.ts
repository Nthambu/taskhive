import { Pipe, type PipeTransform } from '@angular/core';

@Pipe({ name: 'kes' })
export class KesPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    return `KES ${(value ?? 0).toLocaleString('en-KE')}`;
  }
}
