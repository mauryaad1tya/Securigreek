import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';

import { Issue } from '../../models/issue.model';

@Component({
  selector: 'app-issue-detail-drawer',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDividerModule
  ],
  templateUrl: './issue-detail-drawer.component.html',
  styleUrls: ['./issue-detail-drawer.component.scss']
})
export class IssueDetailDrawerComponent {
  @Input() issue!: Issue;
  @Output() close = new EventEmitter<void>();

  onClose() {
    this.close.emit();
  }

  getStatusClass(status: string): string {
    return status.replace('_', '-');
  }

  getPriorityClass(priority: string): string {
    return priority;
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleString();
  }

  getIssueJson(): string {
    return JSON.stringify(this.issue, null, 2);
  }
}
