from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional
import math

from models import Issue, IssueCreate, IssueUpdate, IssuesResponse, IssueStatus, IssuePriority
from database import db

app = FastAPI(title="Issue Tracker API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    return {"status": "ok"}

@app.get("/issues", response_model=IssuesResponse)
async def get_issues(
    search: Optional[str] = Query(None),
    status: Optional[IssueStatus] = Query(None),
    priority: Optional[IssuePriority] = Query(None),
    assignee: Optional[str] = Query(None),
    sort_by: str = Query("updated_at"),
    sort_order: str = Query("desc"),
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100)
):
    issues, total = db.get_issues(
        search=search,
        status=status,
        priority=priority,
        assignee=assignee,
        sort_by=sort_by,
        sort_order=sort_order,
        page=page,
        page_size=page_size
    )
    
    total_pages = math.ceil(total / page_size) if total > 0 else 1
    
    return IssuesResponse(
        issues=issues,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages
    )

@app.get("/issues/{issue_id}", response_model=Issue)
async def get_issue(issue_id: int):
    issue = db.get_issue(issue_id)
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")
    return issue

@app.post("/issues", response_model=Issue)
async def create_issue(issue: IssueCreate):
    return db.create_issue(issue)

@app.put("/issues/{issue_id}", response_model=Issue)
async def update_issue(issue_id: int, issue_update: IssueUpdate):
    updated_issue = db.update_issue(issue_id, issue_update)
    if not updated_issue:
        raise HTTPException(status_code=404, detail="Issue not found")
    return updated_issue

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
