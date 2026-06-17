import { Component, Input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-severity-chip',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './severity-chip.component.html',
  styleUrls: ['./severity-chip.component.scss']
})
export class SeverityChipComponent {
  @Input({ required: true }) severity!: string;

  protected readonly severityClass = computed(() => this.severity.toLowerCase());
}
