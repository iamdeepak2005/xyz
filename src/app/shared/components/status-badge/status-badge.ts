import { Component, Input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './status-badge.component.html',
  styleUrls: ['./status-badge.component.scss']
})
export class StatusBadgeComponent {
  @Input({ required: true }) status!: string;

  protected readonly statusClass = computed(() => {
    const s = this.status.toLowerCase().replace(/\s+/g, '-');
    // Special handling for defect Closed status to differentiate from sprint Closed
    if (s === 'closed' && this.status === 'Closed') {
      // If it's used for sprints/defects we can styling it gray or green. Let's see:
      // Let's mapping 'closed' sprint to grey/neutral and 'closed' defect to grey too
    }
    return s;
  });
}
