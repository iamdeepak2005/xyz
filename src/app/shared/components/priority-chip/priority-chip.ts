import { Component, Input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-priority-chip',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './priority-chip.component.html',
  styleUrls: ['./priority-chip.component.scss']
})
export class PriorityChipComponent {
  @Input({ required: true }) priority!: string;

  protected readonly priorityClass = computed(() => this.priority.toLowerCase());

  protected readonly priorityIcon = computed(() => {
    switch (this.priority.toLowerCase()) {
      case 'critical': return 'gpp_maybe';
      case 'high': return 'keyboard_double_arrow_up';
      case 'medium': return 'keyboard_arrow_up';
      case 'low': return 'keyboard_arrow_down';
      default: return 'help_outline';
    }
  });
}
