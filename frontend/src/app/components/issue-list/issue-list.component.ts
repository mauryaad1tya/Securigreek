import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatDialog } from '@angular/material/dialog';

import { Issue, IssueStatus, IssuePriority, IssueFilters, IssuesResponse } from '../../models/issue.model';
import { IssueService } from '../../services/issue.service';
import { IssueFormComponent } from '../issue-form/issue-form.component';
import { IssueDetailDrawerComponent } from '../issue-detail-drawer/issue-detail-drawer.component';

@Component({
  selector: 'app-issue-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatFormFieldModule,
    MatSidenavModule,
    IssueDetailDrawerComponent
  ],
  templateUrl: './issue-list.component.html',
  styleUrls: ['./issue-list.component.scss']
})
export class IssueListComponent implements OnInit {
  displayedColumns: string[] = ['id', 'title', 'status', 'priority', 'assignee', 'updated_at', 'actions'];
  issues: Issue[] = [];
  totalIssues = 0;
  pageSize = 10;
  currentPage = 0;
  
  filters: IssueFilters = {
    search: '',
    status: undefined,
    priority: undefined,
    assignee: '',
    sort_by: 'updated_at',
    sort_order: 'desc',
    page: 1,
    page_size: 10
  };

  statusOptions = Object.values(IssueStatus);
  priorityOptions = Object.values(IssuePriority);
  
  selectedIssue: Issue | null = null;
  isDrawerOpen = false;

  constructor(
    private issueService: IssueService,
    private router: Router,
    private dialog: MatDialog
  ) {}

  ngOnInit() {
    this.loadIssues();
  }

  loadIssues() {
    this.issueService.getIssues(this.filters).subscribe({
      next: (response: IssuesResponse) => {
        this.issues = response.issues;
        this.totalIssues = response.total;
        this.currentPage = response.page - 1;
      },
      error: (error) => {
        console.error('Error loading issues:', error);
      }
    });
  }

  onSearch() {
    this.filters.page = 1;
    this.currentPage = 0;
    this.loadIssues();
  }

  onFilterChange() {
    this.filters.page = 1;
    this.currentPage = 0;
    this.loadIssues();
  }

  onSortChange(sort: Sort) {
    this.filters.sort_by = sort.active;
    this.filters.sort_order = sort.direction as 'asc' | 'desc' || 'desc';
    this.filters.page = 1;
    this.currentPage = 0;
    this.loadIssues();
  }

  onPageChange(event: PageEvent) {
    this.filters.page = event.pageIndex + 1;
    this.filters.page_size = event.pageSize;
    this.pageSize = event.pageSize;
    this.loadIssues();
  }

  onRowClick(issue: Issue) {
    this.selectedIssue = issue;
    this.isDrawerOpen = true;
  }

  onDrawerClose() {
    this.isDrawerOpen = false;
    this.selectedIssue = null;
  }

  openCreateDialog() {
    const dialogRef = this.dialog.open(IssueFormComponent, {
      width: '600px',
      data: { mode: 'create' }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadIssues();
      }
    });
  }

  openEditDialog(issue: Issue, event: Event) {
    event.stopPropagation();
    
    const dialogRef = this.dialog.open(IssueFormComponent, {
      width: '600px',
      data: { mode: 'edit', issue: issue }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadIssues();
        if (this.selectedIssue && this.selectedIssue.id === issue.id) {
          this.issueService.getIssue(issue.id).subscribe(updatedIssue => {
            this.selectedIssue = updatedIssue;
          });
        }
      }
    });
  }

  getStatusClass(status: IssueStatus): string {
    return status.replace('_', '-');
  }

  getPriorityClass(priority: IssuePriority): string {
    return priority;
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString();
  }

  clearFilters() {
    this.filters = {
      search: '',
      status: undefined,
      priority: undefined,
      assignee: '',
      sort_by: 'updated_at',
      sort_order: 'desc',
      page: 1,
      page_size: 10
    };
    this.currentPage = 0;
    this.loadIssues();
  }
}
