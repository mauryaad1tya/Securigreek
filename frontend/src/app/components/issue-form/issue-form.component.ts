import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';

import { Issue, IssueCreate, IssueUpdate, IssueStatus, IssuePriority } from '../../models/issue.model';
import { IssueService } from '../../services/issue.service';

export interface IssueFormData {
  mode: 'create' | 'edit';
  issue?: Issue;
}

@Component({
  selector: 'app-issue-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatDialogModule
  ],
  templateUrl: './issue-form.component.html',
  styleUrls: ['./issue-form.component.scss']
})
export class IssueFormComponent implements OnInit {
  issueForm: FormGroup;
  isEditMode: boolean;
  statusOptions = Object.values(IssueStatus);
  priorityOptions = Object.values(IssuePriority);

  constructor(
    private fb: FormBuilder,
    private issueService: IssueService,
    private dialogRef: MatDialogRef<IssueFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: IssueFormData
  ) {
    this.isEditMode = data.mode === 'edit';
    this.issueForm = this.createForm();
  }

  ngOnInit() {
    if (this.isEditMode && this.data.issue) {
      this.issueForm.patchValue({
        title: this.data.issue.title,
        description: this.data.issue.description,
        status: this.data.issue.status,
        priority: this.data.issue.priority,
        assignee: this.data.issue.assignee
      });
    }
  }

  private createForm(): FormGroup {
    return this.fb.group({
      title: ['', [Validators.required, Validators.maxLength(200)]],
      description: [''],
      status: [IssueStatus.OPEN, Validators.required],
      priority: [IssuePriority.MEDIUM, Validators.required],
      assignee: ['']
    });
  }

  onSubmit() {
    if (this.issueForm.valid) {
      const formValue = this.issueForm.value;
      
      if (this.isEditMode && this.data.issue) {
        const updateData: IssueUpdate = {
          title: formValue.title,
          description: formValue.description || undefined,
          status: formValue.status,
          priority: formValue.priority,
          assignee: formValue.assignee || undefined
        };

        this.issueService.updateIssue(this.data.issue.id, updateData).subscribe({
          next: (updatedIssue) => {
            this.dialogRef.close(updatedIssue);
          },
          error: (error) => {
            console.error('Error updating issue:', error);
          }
        });
      } else {
        const createData: IssueCreate = {
          title: formValue.title,
          description: formValue.description || undefined,
          status: formValue.status,
          priority: formValue.priority,
          assignee: formValue.assignee || undefined
        };

        this.issueService.createIssue(createData).subscribe({
          next: (newIssue) => {
            this.dialogRef.close(newIssue);
          },
          error: (error) => {
            console.error('Error creating issue:', error);
          }
        });
      }
    }
  }

  onCancel() {
    this.dialogRef.close();
  }

  getTitle(): string {
    return this.isEditMode ? 'Edit Issue' : 'Create New Issue';
  }

  getSubmitButtonText(): string {
    return this.isEditMode ? 'Update' : 'Create';
  }
}
