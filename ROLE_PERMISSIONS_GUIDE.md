# Task Management System - Role-Based Access Control (RBAC) Documentation

## Overview
This document describes the comprehensive role-based access control system implemented in the Task Management application. The system defines specific permissions for each role across all major features: Issues, Boards, Sprints, Workflows, and Notifications.

---

## Available Roles

The system supports 8 different roles, each with specific access levels:

1. **ADMIN** - Full system access
2. **MANAGER** - Project and team management
3. **DEVELOPER** - Development and issue management
4. **TESTER** - Quality assurance and testing
5. **DEVOPS** - Operations and deployment management
6. **PRODUCTION** - Production environment monitoring (read-only)
7. **SUPPORT** - Customer support and issue tracking
8. **NON_TECH** - Business stakeholders (view-only)

---

## Permission Types

### Issue Permissions
- `ISSUE_VIEW` - View issues
- `ISSUE_CREATE` - Create new issues
- `ISSUE_EDIT` - Edit existing issues
- `ISSUE_DELETE` - Delete issues

### Comment Permissions
- `COMMENT_ADD` - Add comments to issues
- `COMMENT_DELETE` - Delete comments

### Board Permissions
- `BOARD_VIEW` - View boards
- `BOARD_CREATE` - Create new boards
- `BOARD_EDIT` - Edit board configuration
- `BOARD_DELETE` - Delete boards

### Sprint Permissions
- `SPRINT_VIEW` - View sprints
- `SPRINT_CREATE` - Create new sprints
- `SPRINT_EDIT` - Edit sprint details
- `SPRINT_START` - Start a sprint
- `SPRINT_CLOSE` - Close/complete a sprint

### Workflow Permissions
- `WORKFLOW_VIEW` - View workflows
- `WORKFLOW_CREATE` - Create new workflows
- `WORKFLOW_EDIT` - Edit workflow configurations

### Notification Permissions
- `NOTIFICATION_VIEW` - View notifications
- `NOTIFICATION_SEND` - Send notifications/emails

### User Permissions
- `USER_VIEW` - View user information
- `USER_MANAGE` - Manage users (create, edit, delete)

---

## Role Permissions Matrix

### 🔴 ADMIN (Full Access)
**Description:** System administrators with complete access to all features.

**Access Level:** Full Control

**Permissions:**
- ✅ ISSUE_VIEW
- ✅ ISSUE_CREATE
- ✅ ISSUE_EDIT
- ✅ ISSUE_DELETE
- ✅ COMMENT_ADD
- ✅ COMMENT_DELETE
- ✅ BOARD_VIEW
- ✅ BOARD_CREATE
- ✅ BOARD_EDIT
- ✅ BOARD_DELETE
- ✅ SPRINT_VIEW
- ✅ SPRINT_CREATE
- ✅ SPRINT_EDIT
- ✅ SPRINT_START
- ✅ SPRINT_CLOSE
- ✅ WORKFLOW_VIEW
- ✅ WORKFLOW_CREATE
- ✅ WORKFLOW_EDIT
- ✅ NOTIFICATION_VIEW
- ✅ NOTIFICATION_SEND
- ✅ USER_VIEW
- ✅ USER_MANAGE

**What they can do:**
- Manage all aspects of the system
- Create/delete users and assign roles
- Create and manage boards, sprints, and workflows
- Full CRUD operations on all issues
- Manage notifications and system configurations

---

### 🟡 MANAGER (Management Level)
**Description:** Project managers and team leads who oversee projects and teams.

**Access Level:** High (Management Operations)

**Permissions:**
- ✅ ISSUE_VIEW
- ✅ ISSUE_CREATE
- ✅ ISSUE_EDIT
- ✅ COMMENT_ADD
- ✅ BOARD_VIEW
- ✅ BOARD_CREATE
- ✅ BOARD_EDIT
- ✅ SPRINT_VIEW
- ✅ SPRINT_CREATE
- ✅ SPRINT_EDIT
- ✅ SPRINT_START
- ✅ SPRINT_CLOSE
- ✅ WORKFLOW_VIEW
- ✅ WORKFLOW_CREATE
- ✅ WORKFLOW_EDIT
- ✅ NOTIFICATION_VIEW
- ✅ NOTIFICATION_SEND
- ✅ USER_VIEW
- ❌ ISSUE_DELETE
- ❌ COMMENT_DELETE
- ❌ BOARD_DELETE
- ❌ USER_MANAGE

**What they can do:**
- Create and manage projects, boards, and sprints
- Create, edit, and assign issues
- Start and close sprints
- Create and configure workflows
- Send notifications to team members
- View user information
- Cannot delete issues, comments, boards, or manage users

---

### 🟢 DEVELOPER (Development Access)
**Description:** Software developers working on issues and features.

**Access Level:** Medium (Development Operations)

**Permissions:**
- ✅ ISSUE_VIEW
- ✅ ISSUE_CREATE
- ✅ ISSUE_EDIT
- ✅ COMMENT_ADD
- ✅ BOARD_VIEW
- ✅ SPRINT_VIEW
- ✅ WORKFLOW_VIEW
- ✅ NOTIFICATION_VIEW
- ❌ ISSUE_DELETE
- ❌ COMMENT_DELETE
- ❌ BOARD_CREATE
- ❌ BOARD_EDIT
- ❌ BOARD_DELETE
- ❌ SPRINT_CREATE
- ❌ SPRINT_EDIT
- ❌ SPRINT_START
- ❌ SPRINT_CLOSE
- ❌ WORKFLOW_CREATE
- ❌ WORKFLOW_EDIT
- ❌ NOTIFICATION_SEND
- ❌ USER_VIEW
- ❌ USER_MANAGE

**What they can do:**
- Create new issues (bugs, features, tasks)
- Edit issue details, status, and assignments
- Add comments to issues
- View boards and sprints
- View workflows
- View their notifications
- Cannot manage boards, sprints, or workflows
- Cannot delete anything

---

### 🔵 TESTER (Quality Assurance)
**Description:** QA engineers and testers who verify and test features.

**Access Level:** Medium (Testing Operations)

**Permissions:**
- ✅ ISSUE_VIEW
- ✅ ISSUE_EDIT (Can update issue status for testing results)
- ✅ COMMENT_ADD
- ✅ BOARD_VIEW
- ✅ SPRINT_VIEW
- ✅ WORKFLOW_VIEW
- ✅ NOTIFICATION_VIEW
- ❌ ISSUE_CREATE
- ❌ ISSUE_DELETE
- ❌ COMMENT_DELETE
- ❌ BOARD_CREATE
- ❌ BOARD_EDIT
- ❌ BOARD_DELETE
- ❌ SPRINT_CREATE
- ❌ SPRINT_EDIT
- ❌ SPRINT_START
- ❌ SPRINT_CLOSE
- ❌ WORKFLOW_CREATE
- ❌ WORKFLOW_EDIT
- ❌ NOTIFICATION_SEND
- ❌ USER_VIEW
- ❌ USER_MANAGE

**What they can do:**
- View all issues, boards, and sprints
- Edit issue status (e.g., mark as tested, failed, passed)
- Add comments with testing results
- View workflows
- View notifications
- Cannot create new issues (developers create bugs based on tester feedback)
- Cannot manage projects or workflows

---

### 🟣 DEVOPS (Operations & Deployment)
**Description:** DevOps engineers managing deployments and infrastructure.

**Access Level:** Medium-High (Operations)

**Permissions:**
- ✅ ISSUE_VIEW
- ✅ ISSUE_EDIT
- ✅ COMMENT_ADD
- ✅ BOARD_VIEW
- ✅ SPRINT_VIEW
- ✅ SPRINT_EDIT
- ✅ WORKFLOW_VIEW
- ✅ WORKFLOW_EDIT
- ✅ NOTIFICATION_VIEW
- ✅ NOTIFICATION_SEND
- ❌ ISSUE_CREATE
- ❌ ISSUE_DELETE
- ❌ COMMENT_DELETE
- ❌ BOARD_CREATE
- ❌ BOARD_EDIT
- ❌ BOARD_DELETE
- ❌ SPRINT_CREATE
- ❌ SPRINT_START
- ❌ SPRINT_CLOSE
- ❌ WORKFLOW_CREATE
- ❌ USER_VIEW
- ❌ USER_MANAGE

**What they can do:**
- View and edit issues related to deployment
- Manage sprint assignments (for deployment planning)
- View and edit workflows (for CI/CD pipelines)
- Add comments on deployment status
- Send notifications about deployments
- View boards and sprints
- Cannot create issues, boards, or sprints
- Cannot manage users

---

### 🟠 PRODUCTION (Production Monitoring)
**Description:** Production support team monitoring live systems.

**Access Level:** Low (Read-Only Access)

**Permissions:**
- ✅ ISSUE_VIEW
- ✅ COMMENT_ADD
- ✅ BOARD_VIEW
- ✅ SPRINT_VIEW
- ✅ NOTIFICATION_VIEW
- ❌ ISSUE_CREATE
- ❌ ISSUE_EDIT
- ❌ ISSUE_DELETE
- ❌ COMMENT_DELETE
- ❌ BOARD_CREATE
- ❌ BOARD_EDIT
- ❌ BOARD_DELETE
- ❌ SPRINT_CREATE
- ❌ SPRINT_EDIT
- ❌ SPRINT_START
- ❌ SPRINT_CLOSE
- ❌ WORKFLOW_VIEW
- ❌ WORKFLOW_CREATE
- ❌ WORKFLOW_EDIT
- ❌ NOTIFICATION_SEND
- ❌ USER_VIEW
- ❌ USER_MANAGE

**What they can do:**
- View production issues
- Add comments about production incidents
- View boards and sprints for context
- View notifications
- **Read-only access** - Cannot modify anything
- Mainly for monitoring and reporting

---

### 🟤 SUPPORT (Customer Support)
**Description:** Customer support team handling user issues and tickets.

**Access Level:** Low-Medium (Support Operations)

**Permissions:**
- ✅ ISSUE_VIEW
- ✅ ISSUE_CREATE (Can create support tickets)
- ✅ COMMENT_ADD
- ✅ BOARD_VIEW
- ✅ NOTIFICATION_VIEW
- ❌ ISSUE_EDIT
- ❌ ISSUE_DELETE
- ❌ COMMENT_DELETE
- ❌ BOARD_CREATE
- ❌ BOARD_EDIT
- ❌ BOARD_DELETE
- ❌ SPRINT_VIEW
- ❌ SPRINT_CREATE
- ❌ SPRINT_EDIT
- ❌ SPRINT_START
- ❌ SPRINT_CLOSE
- ❌ WORKFLOW_VIEW
- ❌ WORKFLOW_CREATE
- ❌ WORKFLOW_EDIT
- ❌ NOTIFICATION_SEND
- ❌ USER_VIEW
- ❌ USER_MANAGE

**What they can do:**
- View customer-related issues
- Create new support tickets/issues
- Add comments to issues (customer feedback)
- View boards for ticket status
- View notifications
- Cannot edit issues (only developers/managers can)
- No access to sprints or workflows
- Limited to support operations only

---

### ⚪ NON_TECH (Business Stakeholders)
**Description:** Non-technical stakeholders, executives, and business users.

**Access Level:** Very Low (View-Only)

**Permissions:**
- ✅ ISSUE_VIEW
- ✅ COMMENT_ADD
- ✅ BOARD_VIEW
- ✅ NOTIFICATION_VIEW
- ❌ ISSUE_CREATE
- ❌ ISSUE_EDIT
- ❌ ISSUE_DELETE
- ❌ COMMENT_DELETE
- ❌ BOARD_CREATE
- ❌ BOARD_EDIT
- ❌ BOARD_DELETE
- ❌ SPRINT_VIEW
- ❌ SPRINT_CREATE
- ❌ SPRINT_EDIT
- ❌ SPRINT_START
- ❌ SPRINT_CLOSE
- ❌ WORKFLOW_VIEW
- ❌ WORKFLOW_CREATE
- ❌ WORKFLOW_EDIT
- ❌ NOTIFICATION_SEND
- ❌ USER_VIEW
- ❌ USER_MANAGE

**What they can do:**
- View issues for business oversight
- View boards to track project progress
- Add comments (business requirements, feedback)
- View notifications
- **Minimal access** - Mainly for reporting and visibility
- Cannot create or edit anything
- No access to sprints, workflows, or user management

---

## Security Implementation

### Permission Checking
The system uses `PermissionService` to enforce permissions at the controller level. Every controller method checks if the current user has the required permission before executing the operation.

### Example Usage in Controllers:
```java
@PostMapping("/create")
public ResponseEntity<IssueDTO> create(@RequestBody IssueDTO dto) {
    permissionService.requirePermission(Permission.ISSUE_CREATE);
    // ... business logic
}
```

### Access Denied Handling
If a user attempts an operation without the required permission, the system throws an `AccessDeniedException` with a descriptive message. The frontend should display this error to the user.

---

## API Endpoint Permission Requirements

### Issues (`/api/issues`)
- `POST /create` - Requires `ISSUE_CREATE`
- `GET /{id}` - Requires `ISSUE_VIEW`
- `GET /assign/{email}` - Requires `ISSUE_VIEW`
- `PATCH /{id}/status` - Requires `ISSUE_EDIT`
- `POST /{id}/comments` - Requires `COMMENT_ADD`

### Boards (`/api/boards`)
- `GET /` - Requires `BOARD_VIEW`
- `POST /create_board` - Requires `BOARD_CREATE`
- `GET /{id}` - Requires `BOARD_VIEW`
- `GET /{id}/columns` - Requires `BOARD_VIEW`
- `POST /{id}/columns` - Requires `BOARD_EDIT`
- `POST /{id}/cards` - Requires `BOARD_EDIT`
- `POST /{id}/cards/{cardId}/move` - Requires `BOARD_EDIT`

### Sprints (`/api/sprints`)
- `GET /` - Requires `SPRINT_VIEW`
- `POST /create` - Requires `SPRINT_CREATE`
- `PUT /assign/{sprintId}/{issueId}` - Requires `SPRINT_EDIT`
- `PUT /{sprintId}/start` - Requires `SPRINT_START`
- `PUT /{sprintId}/close` - Requires `SPRINT_CLOSE`
- `GET /{sprintId}/burnDown` - Requires `SPRINT_VIEW`

### Backlog (`/api/backLogs`)
- `GET /{projectId}` - Requires `ISSUE_VIEW`
- `GET /{projectId}/hierarchy` - Requires `ISSUE_VIEW`
- `POST /{projectId}/record` - Requires `ISSUE_EDIT`
- `PUT /add-to_sprint/{issueId}` - Requires `SPRINT_EDIT`

### Workflows (`/api/workFlows`)
- `POST /create` - Requires `WORKFLOW_CREATE`
- `GET /all` - Requires `WORKFLOW_VIEW`
- `GET /{name}` - Requires `WORKFLOW_VIEW`
- `POST /allowed` - Requires `WORKFLOW_VIEW`

### Notifications (`/api/notifications`)
- `GET /` - Requires `NOTIFICATION_VIEW`
- `POST /send` - Requires `NOTIFICATION_SEND`

---

## Testing Recommendations

### Test Scenarios for Each Role:

1. **ADMIN**: Test full CRUD operations on all features
2. **MANAGER**: Test project management without user management
3. **DEVELOPER**: Test issue creation and editing
4. **TESTER**: Test issue viewing and status updates
5. **DEVOPS**: Test workflow management and notifications
6. **PRODUCTION**: Test read-only access
7. **SUPPORT**: Test ticket creation only
8. **NON_TECH**: Test view-only access

### Expected Behavior:
- Users with insufficient permissions should receive a **403 Forbidden** error
- Error message should clearly state: "You do not have permission to perform this action: [PERMISSION_NAME]"

---

## Frontend Integration Notes

### Conditional UI Rendering
The frontend should check user permissions and hide/disable UI elements for actions the user cannot perform:

```javascript
// Example: Only show "Create Board" button for users with BOARD_CREATE permission
if (userPermissions.includes('BOARD_CREATE')) {
  // Show create button
}
```

### Error Handling
When a 403 error is received:
1. Display a user-friendly message
2. Log the permission error for debugging
3. Do not allow retry attempts (permission issue, not network issue)

---

## Change Log

### Version 1.0 (2026-01-16)
- Initial implementation of role-based access control
- Added permissions for all 8 roles
- Implemented permission checking in all controllers
- Added comprehensive documentation

---

## Future Enhancements

1. **Dynamic Role Assignment**: Allow admins to create custom roles
2. **Permission Auditing**: Log all permission checks for security audits
3. **Granular Permissions**: Add project-level and issue-level permissions
4. **Permission UI**: Admin dashboard to manage role permissions
5. **Permission Caching**: Cache user permissions for better performance

---

## Support & Contact

For questions or issues related to permissions and access control, please contact the development team or refer to the main project documentation.

**Last Updated:** January 16, 2026  
**Version:** 1.0  
**Maintained By:** TaskManagement Development Team
