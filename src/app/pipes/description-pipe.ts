import { Pipe, PipeTransform } from '@angular/core';

type DescriptionValue = string | { value?: string } | null | undefined;

@Pipe({
  name: 'description',
})
export class DescriptionPipe implements PipeTransform {
  transform(value: DescriptionValue, maxLength?: number): string {
    // Handle string, { value } object, or missing value
    let text = '';
    if (typeof value === 'string') {
      text = value.trim();
    } else if (value && typeof value === 'object' && typeof value.value === 'string') {
      text = value.value.trim();
    }

    if (!text) {
      return 'No description available';
    }

    // Return full text when no limit is given or text is already short enough
    if (!maxLength || maxLength <= 0 || text.length <= maxLength) {
      return text;
    }

    // Cut at the last space before maxLength when available
    const prefix = text.slice(0, maxLength);
    const lastSpace = prefix.lastIndexOf(' ');
    const cutIndex = lastSpace > 0 ? lastSpace : maxLength;

    return `${prefix.slice(0, cutIndex).trimEnd()}...`;
  }
}
