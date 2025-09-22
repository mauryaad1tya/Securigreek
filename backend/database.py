from typing import List, Optional
from datetime import datetime
from models import Issue, IssueCreate, IssueUpdate, IssueStatus, IssuePriority
import math

class InMemoryDatabase:
    def __init__(self):
        self.issues: List[Issue] = []
        self.next_id = 1
        self._add_sample_data()
    
    def _add_sample_data(self):
        sample_issues = [
            IssueCreate(
                title="Login fails with special characters",
                description="Users can't login when password contains @#$ symbols",
                status=IssueStatus.OPEN,
                priority=IssuePriority.HIGH,
                assignee="john.doe@company.com"
            ),
            IssueCreate(
                title="Add dark theme",
                description="Users want dark mode option in settings",
                status=IssueStatus.IN_PROGRESS,
                priority=IssuePriority.MEDIUM,
                assignee="sarah.wilson@company.com"
            ),
            IssueCreate(
                title="Slow database queries",
                description="User search is taking 5+ seconds to load",
                status=IssueStatus.OPEN,
                priority=IssuePriority.CRITICAL,
                assignee="mike.chen@company.com"
            ),
            IssueCreate(
                title="Update API docs",
                description="New endpoints need documentation",
                status=IssueStatus.CLOSED,
                priority=IssuePriority.LOW,
                assignee="alice.brown@company.com"
            ),
            IssueCreate(
                title="Mobile layout broken",
                description="App doesn't work on phones",
                status=IssueStatus.OPEN,
                priority=IssuePriority.MEDIUM,
                assignee="david.kim@company.com"
            )
        ]
        
        for issue_data in sample_issues:
            self.create_issue(issue_data)
    
    def create_issue(self, issue_data: IssueCreate) -> Issue:
        now = datetime.now()
        issue = Issue(
            id=self.next_id,
            **issue_data.model_dump(),
            created_at=now,
            updated_at=now
        )
        self.issues.append(issue)
        self.next_id += 1
        return issue
    
    def get_issue(self, issue_id: int) -> Optional[Issue]:
        return next((issue for issue in self.issues if issue.id == issue_id), None)
    
    def update_issue(self, issue_id: int, issue_update: IssueUpdate) -> Optional[Issue]:
        issue = self.get_issue(issue_id)
        if not issue:
            return None
        
        update_data = issue_update.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(issue, field, value)
        
        issue.updated_at = datetime.now()
        return issue
    
    def get_issues(
        self,
        search: Optional[str] = None,
        status: Optional[IssueStatus] = None,
        priority: Optional[IssuePriority] = None,
        assignee: Optional[str] = None,
        sort_by: str = "updated_at",
        sort_order: str = "desc",
        page: int = 1,
        page_size: int = 10
    ) -> tuple[List[Issue], int]:
        filtered_issues = self.issues.copy()
        
        if search:
            search_lower = search.lower()
            filtered_issues = [
                issue for issue in filtered_issues
                if search_lower in issue.title.lower() or 
                   (issue.description and search_lower in issue.description.lower())
            ]
        
        if status:
            filtered_issues = [issue for issue in filtered_issues if issue.status == status]
        
        if priority:
            filtered_issues = [issue for issue in filtered_issues if issue.priority == priority]
        
        if assignee:
            filtered_issues = [
                issue for issue in filtered_issues 
                if issue.assignee and assignee.lower() in issue.assignee.lower()
            ]
        
        reverse = sort_order.lower() == "desc"
        if sort_by == "id":
            filtered_issues.sort(key=lambda x: x.id, reverse=reverse)
        elif sort_by == "title":
            filtered_issues.sort(key=lambda x: x.title.lower(), reverse=reverse)
        elif sort_by == "status":
            filtered_issues.sort(key=lambda x: x.status.value, reverse=reverse)
        elif sort_by == "priority":
            priority_order = {"low": 1, "medium": 2, "high": 3, "critical": 4}
            filtered_issues.sort(key=lambda x: priority_order.get(x.priority.value, 0), reverse=reverse)
        elif sort_by == "assignee":
            filtered_issues.sort(key=lambda x: x.assignee or "", reverse=reverse)
        elif sort_by == "created_at":
            filtered_issues.sort(key=lambda x: x.created_at, reverse=reverse)
        else:
            filtered_issues.sort(key=lambda x: x.updated_at, reverse=reverse)
        
        total = len(filtered_issues)
        
        start_idx = (page - 1) * page_size
        end_idx = start_idx + page_size
        paginated_issues = filtered_issues[start_idx:end_idx]
        
        return paginated_issues, total

db = InMemoryDatabase()
