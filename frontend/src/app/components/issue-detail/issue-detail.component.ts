import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatCardModule } from '@angular/material/card';

import { Issue } from '../../models/issue.model';
import { IssueService } from '../../services/issue.service';

@Component({
  selector: 'app-issue-detail',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDividerModule,
    MatCardModule
  ],
  templateUrl: './issue-detail.component.html',
  styleUrls: ['./issue-detail.component.scss']
})
export class IssueDetailComponent implements OnInit {
  issue: Issue | null = null;
  loading = true;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private issueService: IssueService
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadIssue(parseInt(id, 10));
    } else {
      this.error = 'Invalid issue ID';
      this.loading = false;
    }
  }

  loadIssue(id: number) {
    this.issueService.getIssue(id).subscribe({
      next: (issue) => {
        this.issue = issue;
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Issue not found';
        this.loading = false;
        console.error('Error loading issue:', error);
      }
    });
  }

  goBack() {
    this.router.navigate(['/issues']);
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
    return this.issue ? JSON.stringify(this.issue, null, 2) : '';
  }
}
