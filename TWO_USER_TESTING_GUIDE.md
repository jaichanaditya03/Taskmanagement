# 🎯 Complete Testing Guide: Two-User Testing Scenario

## Overview

This guide will help you test all features of the TaskManagement system using two users: **Jaichan** and **Giridhar**. This comprehensive testing ensures collaboration features work correctly and helps identify any issues.

---

## 📋 Prerequisites Setup

### Before Starting:

1. ✅ **Backend Running:** `http://localhost:8081`
2. ✅ **Frontend Running:** `http://localhost:3000`
3. ✅ **Database:** MySQL running and accessible
4. ✅ **Two Email Accounts:** Ready for registration

### Start Applications:

**Terminal 1 - Backend:**
```powershell
cd C:\STS_Workspace\Taskmanagement\backend
.\mvnw.cmd spring-boot:run
```

**Terminal 2 - Frontend:**
```powershell
cd C:\STS_Workspace\Taskmanagement\frontend
npm start
```

**Wait for both to start completely before proceeding.**

---

## 👥 STEP 1: User Registration & Setup

### 1.1 Register User 1: Jaichan (Chrome - Normal Mode)

**Browser:** Chrome (Normal Mode)  
**URL:** http://localhost:3000/register

**Registration Details:**
```
Name:     Jaichan
Email:    jaichanaditya143@gmail.com
Password: jaichan123
Role:     ADMIN (or leave default)
```

**Actions:**
1. Open Chrome browser
2. Navigate to http://localhost:3000/register
3. Fill in the registration form
4. Click "Register" button
5. You'll be redirected to login page

**Login Jaichan:**
```
Email:    jaichanaditya143@gmail.com
Password: jaichan123
```

**Expected Result:**
- ✅ Registration successful
- ✅ Redirected to Dashboard
- ✅ Navbar shows "Jaichan"
- ✅ All menu items visible

---

### 1.2 Register User 2: Giridhar (Chrome - Incognito Mode)

**Open Incognito Window:**
- Windows: `Ctrl + Shift + N`
- Mac: `Cmd + Shift + N`

**Browser:** Chrome (Incognito Mode)  
**URL:** http://localhost:3000/register

**Registration Details:**
```
Name:     Giridhar
Email:    giridhar@example.com
Password: giridhar123
Role:     DEVELOPER (or MANAGER)
```

**Actions:**
1. Open Chrome Incognito window
2. Navigate to http://localhost:3000/register
3. Fill in the registration form
4. Click "Register" button
5. You'll be redirected to login page

**Login Giridhar:**
```
Email:    giridhar@example.com
Password: giridhar123
```

**Expected Result:**
- ✅ Registration successful
- ✅ Redirected to Dashboard
- ✅ Navbar shows "Giridhar"
- ✅ Both windows can work independently

---

## 🎯 STEP 2: Testing BOARDS Feature

### 2.1 Create First Board (Jaichan - Chrome)

**User:** Jaichan (Chrome Normal Mode)

**Actions:**
1. Click **"Boards"** in the left sidebar
2. You should see the Boards page
3. Click **"Create New Board"** button (or similar)
4. Fill in the form:
   ```
   Board Name:   Project Alpha
   Project Key:  ALPHA
   Board Type:   KANBAN
   ```
5. Click **"Create Board"**

**Expected Result:**
- ✅ Success toast message appears
- ✅ Board "Project Alpha" appears in the boards list
- ✅ No automatic logout
- ✅ Console shows: "Boards response received"

**Check Browser Console (F12):**
```
=== BoardsPage: fetchBoards called ===
Token exists: true
Token preview: eyJhbGciOiJIUzI1Ni...
Making GET request to /boards
Boards response received: [...]
Boards set successfully
=== BoardsPage: fetchBoards complete ===
```

---

### 2.2 View Board Details (Jaichan)

**Actions:**
1. Click on **"Project Alpha"** board from the list
2. Board view should open

**Expected Result:**
- ✅ Board opens successfully
- ✅ Shows board columns (e.g., TODO, IN PROGRESS, DONE)
- ✅ Can see board name and project key
- ✅ No errors or logout

---

### 2.3 Create Second Board (Giridhar - Incognito)

**User:** Giridhar (Chrome Incognito)

**Actions:**
1. Switch to Giridhar's Incognito window
2. Click **"Boards"** in sidebar
3. Click **"Create New Board"**
4. Fill in:
   ```
   Board Name:   Project Beta
   Project Key:  BETA
   Board Type:   SCRUM
   ```
5. Click **"Create Board"**

**Expected Result:**
- ✅ Giridhar can create boards
- ✅ Board appears in Giridhar's boards list
- ✅ No conflicts with Jaichan's session
- ✅ Both users can work independently

---

### 2.4 Verify Board Visibility (Both Users)

**Action:**
1. **Jaichan:** Refresh boards page
2. **Giridhar:** Refresh boards page
3. Both should see all created boards (if permissions allow)

**Expected Result:**
- ✅ Both users see: "Project Alpha" and "Project Beta"
- ✅ Boards are persisted in database
- ✅ Real-time updates work (after refresh)

---

## 📦 STEP 3: Testing BACKLOG Feature

### 3.1 Create Backlog Issues (Jaichan - Chrome)

**User:** Jaichan

**Actions:**
1. Click **"Backlog"** in the left sidebar
2. You should see the Backlog page
3. Click **"Create Issue"** button
4. Fill in Issue #1:
   ```
   Title:       Setup Database Schema
   Description: Create tables for users, tasks, and projects
   Priority:    HIGH
   Type:        TASK
   ```
5. Click **"Create"** or **"Submit"**

**Expected Result:**
- ✅ Issue appears in backlog list
- ✅ Success message shown
- ✅ Console shows: "Backlog response received"

**Check Console (F12):**
```
=== BacklogPage: fetchBacklog called ===
Token exists: true
Token preview: eyJhbGciOiJIUzI1Ni...
Making GET request to /backLogs/1
Backlog response received: [...]
Backlog items set successfully
=== BacklogPage: fetchBacklog complete ===
```

---

### 3.2 Create Multiple Issues (Jaichan)

**Create these additional issues:**

**Issue #2:**
```
Title:       Design Login Page
Description: Create beautiful login UI with validation
Priority:    MEDIUM
Type:        STORY
```

**Issue #3:**
```
Title:       Fix Login Bug
Description: Users getting logged out automatically
Priority:    HIGH
Type:        BUG
```

**Issue #4:**
```
Title:       Write Unit Tests
Description: Add unit tests for authentication module
Priority:    LOW
Type:        TASK
```

**Issue #5:**
```
Title:       API Documentation
Description: Document all REST API endpoints
Priority:    MEDIUM
Type:        TASK
```

**Expected Result:**
- ✅ All 5 issues created successfully
- ✅ All visible in backlog
- ✅ Can filter/sort issues

---

### 3.3 View Backlog (Giridhar - Incognito)

**User:** Giridhar

**Actions:**
1. Switch to Giridhar's Incognito window
2. Click **"Backlog"** in sidebar
3. View all backlog items

**Expected Result:**
- ✅ Giridhar can see all backlog items created by Jaichan
- ✅ Can filter and search issues
- ✅ No authentication errors
- ✅ No automatic logout

---

### 3.4 Create Issue as Giridhar

**User:** Giridhar

**Actions:**
1. Click **"Create Issue"** in Backlog page
2. Fill in:
   ```
   Title:       Setup CI/CD Pipeline
   Description: Configure Jenkins for automated deployment
   Priority:    HIGH
   Type:        TASK
   ```
3. Click **"Create"**

**Expected Result:**
- ✅ Issue created by Giridhar
- ✅ Shows in both users' backlog views
- ✅ Shows creator name (Giridhar)

---

### 3.5 Assign Issue to User (Jaichan)

**User:** Jaichan

**Actions:**
1. Find issue "Setup Database Schema"
2. Click **"Assign"** or **"Edit"**
3. Assign to: **giridhar@example.com**
4. Save

**Expected Result:**
- ✅ Issue assigned to Giridhar
- ✅ Giridhar should get notification (if enabled)
- ✅ Issue shows assignee name

---

## ⚡ STEP 4: Testing SPRINTS Feature

### 4.1 Create Sprint (Jaichan - Chrome)

**User:** Jaichan (ADMIN role recommended)

**Actions:**
1. Click **"Sprints"** in sidebar
2. Click **"Create New Sprint"** or **"Start Sprint"**
3. Fill in:
   ```
   Sprint Name:   Sprint 1 - January 2026
   Start Date:    Today (2026-01-14)
   End Date:      2026-01-28 (2 weeks)
   Goal:          Complete authentication and user management features
   ```
4. Click **"Create Sprint"**

**Expected Result:**
- ✅ Sprint created successfully
- ✅ Shows in sprint list
- ✅ Status: PLANNED
- ✅ Shows date range

---

### 4.2 Add Issues to Sprint (Jaichan)

**Actions:**
1. In Sprint view, find "Sprint 1"
2. Click **"Add Issues"** or similar button
3. Select these issues from backlog:
   - ✅ Setup Database Schema
   - ✅ Design Login Page
   - ✅ Fix Login Bug
4. Click **"Add to Sprint"**

**Alternative Method (Drag & Drop):**
1. If drag-and-drop is available:
2. Drag issues from backlog section to sprint section
3. Drop into sprint

**Expected Result:**
- ✅ 3 issues added to Sprint 1
- ✅ Issues removed from backlog (or marked as in-sprint)
- ✅ Sprint shows issue count: 3 issues

---

### 4.3 Start Sprint (Jaichan)

**Actions:**
1. Find "Sprint 1 - January 2026"
2. Click **"Start Sprint"** button
3. Confirm start (if confirmation dialog appears)

**Expected Result:**
- ✅ Sprint status changes to: **ACTIVE**
- ✅ Shows countdown: "14 days remaining"
- ✅ Issues can now be moved on board
- ✅ Sprint timeline starts

---

### 4.4 View Active Sprint (Giridhar - Incognito)

**User:** Giridhar

**Actions:**
1. Switch to Giridhar's window
2. Click **"Sprints"** in sidebar
3. View sprint details

**Expected Result:**
- ✅ Giridhar sees "Sprint 1 - January 2026"
- ✅ Status shows as: **ACTIVE**
- ✅ Can see all issues in sprint
- ✅ Can see issues assigned to him
- ✅ Can view sprint progress

---

### 4.5 Update Issue Status on Board (Giridhar)

**User:** Giridhar

**Actions:**
1. Go to **"Boards"** page
2. Select a board (e.g., "Project Alpha")
3. Find issue "Setup Database Schema" (assigned to Giridhar)
4. **Drag** the issue from **"TODO"** column to **"IN PROGRESS"** column
5. Drop it

**Expected Result:**
- ✅ Issue moves to IN PROGRESS column
- ✅ Issue status updated in database
- ✅ Shows Giridhar as the person who moved it
- ✅ Timestamp updated

---

### 4.6 Verify Updates (Jaichan - Chrome)

**User:** Jaichan

**Actions:**
1. Switch to Jaichan's Chrome window
2. Navigate to Boards
3. Refresh the page (F5)
4. Check the issue status

**Expected Result:**
- ✅ Issue "Setup Database Schema" is in **IN PROGRESS**
- ✅ Shows who moved it (Giridhar)
- ✅ Shows when it was moved
- ✅ Changes are synchronized between users

---

### 4.7 Move Issue to Done (Giridhar)

**User:** Giridhar

**Actions:**
1. On Boards page
2. Drag "Design Login Page" from **IN PROGRESS** to **DONE**
3. Add a comment (if prompted): "Login page completed and tested"

**Expected Result:**
- ✅ Issue moved to DONE
- ✅ Sprint progress updated
- ✅ Issue marked as complete

---

### 4.8 Complete Sprint (Jaichan)

**User:** Jaichan

**Actions:**
1. Go to Sprints page
2. Find "Sprint 1 - January 2026"
3. Click **"Complete Sprint"** or **"End Sprint"**
4. Confirm completion

**Expected Result:**
- ✅ Sprint status: **COMPLETED**
- ✅ Shows completed issues count
- ✅ Shows incomplete issues (moved back to backlog)
- ✅ Sprint archived

---

## 🔔 STEP 5: Testing NOTIFICATIONS Feature

### 5.1 Create Notification Trigger (Jaichan)

**User:** Jaichan

**Actions:**
1. Go to **Boards** or **Backlog**
2. Find issue "API Documentation"
3. Click **"Assign"** or **"Edit"**
4. Assign to: **giridhar@example.com**
5. Save

**Expected Result:**
- ✅ Issue assigned to Giridhar
- ✅ Notification created for Giridhar
- ✅ Backend sends notification (check backend logs)

---

### 5.2 Check Notifications (Giridhar - Incognito)

**User:** Giridhar

**Actions:**
1. Switch to Giridhar's window
2. Click **"Notifications"** in left sidebar
3. View notification list

**Expected Result:**
- ✅ Shows notification: "Jaichan assigned you to 'API Documentation'"
- ✅ Shows timestamp (e.g., "Just now" or "2 minutes ago")
- ✅ Shows issue link
- ✅ Notification is unread (highlighted)

---

### 5.3 Click Notification (Giridhar)

**Actions:**
1. Click on the notification
2. Should navigate to the issue

**Expected Result:**
- ✅ Redirects to issue detail page
- ✅ Shows "API Documentation" issue
- ✅ Notification marked as read
- ✅ Badge count decreases

---

### 5.4 Test @Mention Feature (Jaichan)

**User:** Jaichan

**Actions:**
1. Open issue "Setup Database Schema"
2. Scroll to comments section
3. Add comment: `@giridhar please review the database schema and provide feedback`
4. Click **"Add Comment"** or **"Submit"**

**Expected Result:**
- ✅ Comment posted successfully
- ✅ @giridhar is highlighted in comment
- ✅ Giridhar gets notification about mention

---

### 5.5 Check Mention Notification (Giridhar)

**User:** Giridhar

**Actions:**
1. Check notification bell icon (top-right)
2. Click the bell icon
3. View dropdown notifications

**Expected Result:**
- ✅ Shows: "Jaichan mentioned you in 'Setup Database Schema'"
- ✅ Click navigates to comment
- ✅ Comment is highlighted or scrolled to

---

### 5.6 Test Notification Bell (Both Users)

**Both Jaichan and Giridhar:**

**Actions:**
1. Look at bell icon in top-right corner
2. Note the red badge showing unread count
3. Click bell icon
4. View notification dropdown

**Expected Result:**
- ✅ Bell icon shows unread count badge (e.g., "3")
- ✅ Dropdown shows recent notifications
- ✅ Can click "Mark all as read"
- ✅ Can click individual notifications
- ✅ Badge updates after reading

---

### 5.7 Mark All Notifications as Read (Giridhar)

**User:** Giridhar

**Actions:**
1. Click bell icon
2. Click **"Mark all as read"** button
3. Close dropdown

**Expected Result:**
- ✅ All notifications marked as read
- ✅ Badge count becomes 0
- ✅ Dropdown refreshes
- ✅ Notifications no longer highlighted

---

## 🔄 STEP 6: Testing WORKFLOW Feature

### 6.1 View Workflow Settings (Jaichan - ADMIN)

**User:** Jaichan (ADMIN role)

**Actions:**
1. Click **"Workflow"** in left sidebar
2. View workflow configuration page

**Expected Result:**
- ✅ Shows workflow diagram or settings
- ✅ Shows workflow states:
  - TODO
  - IN PROGRESS
  - IN REVIEW
  - TESTING
  - DONE
- ✅ Shows transitions between states
- ✅ Can edit workflow (if ADMIN)

---

### 6.2 Test Workflow Transitions (Jaichan)

**User:** Jaichan

**Actions:**
1. Go to an issue on the board
2. Try moving through workflow:
   - TODO → IN PROGRESS ✅
   - IN PROGRESS → IN REVIEW ✅
   - IN REVIEW → TESTING ✅
   - TESTING → DONE ✅
3. Try invalid transition:
   - TODO → DONE (should be blocked)

**Expected Result:**
- ✅ Valid transitions work smoothly
- ✅ Invalid transitions blocked or show warning
- ✅ Workflow rules enforced
- ✅ Status updates correctly

---

### 6.3 View Workflow as Regular User (Giridhar)

**User:** Giridhar (DEVELOPER role)

**Actions:**
1. Switch to Giridhar's window
2. Click **"Workflow"** in sidebar
3. View workflow (read-only if not admin)

**Expected Result:**
- ✅ Can view workflow states
- ✅ Can see transitions
- ✅ Cannot edit (if not admin)
- ✅ Can understand workflow rules

---

### 6.4 Customize Workflow (Jaichan - ADMIN Only)

**User:** Jaichan (ADMIN)

**Actions:**
1. In Workflow page
2. Click **"Edit Workflow"** or **"Customize"**
3. Add new status: **"CODE REVIEW"**
4. Add transition: IN PROGRESS → CODE REVIEW → TESTING
5. Save changes

**Expected Result:**
- ✅ New status "CODE REVIEW" added
- ✅ Transitions updated
- ✅ Changes saved to database
- ✅ Reflects on all boards

---

### 6.5 Test Custom Workflow (Giridhar)

**User:** Giridhar

**Actions:**
1. Go to Boards page
2. Refresh page to get latest workflow
3. Move an issue to new "CODE REVIEW" column
4. Verify workflow enforces new rules

**Expected Result:**
- ✅ Can see "CODE REVIEW" column
- ✅ Can move issues to CODE REVIEW
- ✅ Workflow rules enforced
- ✅ Custom workflow works for all users

---

## 🧪 STEP 7: Advanced Collaboration Testing

### 7.1 Complete Issue Assignment Flow

**Scenario:** Jaichan assigns task to Giridhar, Giridhar completes it

**Jaichan (Chrome):**
1. Go to Backlog
2. Create new issue:
   ```
   Title:       Build REST API for Tasks
   Description: Create CRUD endpoints for task management
   Priority:    HIGH
   Type:        STORY
   ```
3. Assign to: **giridhar@example.com**
4. Set Due Date: 7 days from now
5. Add comment: "@giridhar this is urgent, please prioritize"
6. Save

**Giridhar (Incognito):**
7. Check notifications - should see assignment
8. Click notification to open issue
9. Read description and comment
10. Move issue to **IN PROGRESS** on board
11. Add comment: "Started working on it, will complete by end of day"
12. Work on issue...
13. Move issue to **DONE**
14. Add comment: "Completed REST API with all CRUD operations. Ready for review."

**Jaichan (Chrome):**
15. Check notifications - should see completion notification
16. Open the issue
17. Review the work
18. Move to **IN REVIEW** status
19. Add comment: "@giridhar Great work! Approved."
20. Close issue or mark as complete

**Expected Result:**
- ✅ Complete flow works end-to-end
- ✅ Notifications at each step
- ✅ Comments visible to both users
- ✅ Status updates synchronized
- ✅ Collaboration smooth

---

### 7.2 Sprint Planning Collaboration

**Scenario:** Both users plan sprint together

**Jaichan (Chrome):**
1. Go to Sprints
2. Create "Sprint 2 - February 2026"
3. Set dates and goals

**Giridhar (Incognito):**
4. Go to Sprints
5. View "Sprint 2"
6. Refresh to see Jaichan's sprint

**Both Users (Collaborate):**
7. Jaichan starts adding issues to sprint
8. Giridhar suggests more issues to add
9. Both discuss and estimate story points (via comments)
10. Finalize sprint backlog
11. Jaichan starts the sprint
12. Both users work on assigned tasks

**Expected Result:**
- ✅ Both users can view sprint
- ✅ Can add issues simultaneously (with refresh)
- ✅ Sprint planning collaborative
- ✅ No conflicts or data loss

---

### 7.3 Test Concurrent Board Updates

**Scenario:** Both users move cards at same time

**Setup:**
1. Both users open same board
2. Board has multiple issues

**Jaichan (Chrome):**
1. Drag "Issue A" from TODO to IN PROGRESS
2. Wait 2 seconds
3. Drag "Issue B" from TODO to IN PROGRESS

**Giridhar (Incognito) - Same Time:**
1. Drag "Issue C" from IN PROGRESS to DONE
2. Wait 2 seconds
3. Drag "Issue D" from TODO to IN PROGRESS

**Both Users:**
4. Refresh pages
5. Verify all changes persisted

**Expected Result:**
- ✅ All 4 issues updated correctly
- ✅ No data loss
- ✅ No conflicts
- ✅ Both users see all changes after refresh
- ✅ Database consistent

---

## 📊 STEP 8: Verification Checklist

### ✅ Feature Verification

Use this checklist to verify all features work:

#### Boards Feature
- [ ] Can create boards (Jaichan)
- [ ] Can create boards (Giridhar)
- [ ] Can view all boards (both users)
- [ ] Can add columns to board
- [ ] Can drag & drop issues
- [ ] Board state persists across users
- [ ] No logout when accessing boards
- [ ] Console shows proper logs (no errors)

#### Backlog Feature
- [ ] Can create issues (Jaichan)
- [ ] Can create issues (Giridhar)
- [ ] Can view all backlog items (both users)
- [ ] Can prioritize issues
- [ ] Can move issues to sprint
- [ ] Can assign issues to users
- [ ] Can add descriptions and comments
- [ ] No logout when accessing backlog
- [ ] Console shows proper logs

#### Sprints Feature
- [ ] Can create sprints (Jaichan)
- [ ] Can view sprints (Giridhar)
- [ ] Can start/end sprints
- [ ] Can add issues to sprint
- [ ] Can remove issues from sprint
- [ ] Can view sprint progress/burndown
- [ ] Sprint dates work correctly
- [ ] Can complete sprint
- [ ] Sprint status synchronized

#### Notifications Feature
- [ ] Notifications appear on assignments
- [ ] Bell icon shows unread count
- [ ] Can mark notifications as read
- [ ] Can mark all as read
- [ ] @mentions work in comments
- [ ] Assignment notifications work
- [ ] Can click notification to navigate
- [ ] Notifications persist after refresh

#### Workflow Feature
- [ ] Can view workflow (both users)
- [ ] Can customize workflow (ADMIN only)
- [ ] Workflow transitions enforced
- [ ] Custom statuses work
- [ ] All users see same workflow
- [ ] Workflow rules prevent invalid transitions

#### Collaboration
- [ ] Multiple users can login simultaneously
- [ ] Changes reflect across sessions (after refresh)
- [ ] No conflicts when editing different items
- [ ] Permissions work correctly (ADMIN vs DEVELOPER)
- [ ] Real-time updates work (after refresh)
- [ ] No data loss during concurrent operations

---

## 🐛 Troubleshooting Guide

### Issue: Getting Logged Out Automatically

**Symptoms:**
- Click Boards/Backlog/Sprints → redirected to login
- No visible errors in UI

**Debug Steps:**

1. **Open Browser Console (F12)**
   ```
   Look for these logs:
   
   === BoardsPage: fetchBoards called ===
   Token exists: true/false
   Error status: 401/403
   
   If you see 401/403:
   - Token might be invalid/expired
   - Authentication issue
   ```

2. **Check Token in LocalStorage**
   ```
   In Console, type:
   localStorage.getItem('token')
   
   Should return a long JWT token starting with "eyJ..."
   If null or undefined, that's the issue.
   ```

3. **Check Backend Logs**
   ```
   Look at backend terminal for errors like:
   - JWT expired
   - Invalid token
   - User not found
   ```

**Solutions:**
- ✅ Clear browser cache and cookies
- ✅ Logout and login again
- ✅ Check JWT secret in application.properties
- ✅ Verify database has user records
- ✅ Check backend is running on port 8081

---

### Issue: Features Not Loading / Showing Empty

**Symptoms:**
- Boards page shows "No boards"
- Backlog page empty
- Console shows errors

**Debug Steps:**

1. **Check Console Logs**
   ```
   Look for:
   === BoardsPage Error ===
   Error status: 404/500
   Error message: ...
   ```

2. **Check Network Tab (F12 → Network)**
   ```
   Filter: XHR
   
   Find failed request (red)
   Click on it
   Check:
   - Request URL (correct?)
   - Response Status (404/500?)
   - Response Data (error message?)
   ```

3. **Verify Backend Endpoints**
   ```
   Check these endpoints exist:
   GET  /api/boards
   GET  /api/backLogs/{projectId}
   GET  /api/sprints
   GET  /api/notifications
   ```

**Solutions:**
- ✅ Verify backend is running
- ✅ Check database connection
- ✅ Verify endpoints exist in backend
- ✅ Check data exists in database
- ✅ Create sample data if database empty

---

### Issue: Changes Not Reflecting Between Users

**Symptoms:**
- Jaichan creates board, Giridhar doesn't see it
- Updates not synchronized

**Debug Steps:**

1. **Try Manual Refresh**
   ```
   Press F5 on both windows
   Changes should appear after refresh
   ```

2. **Check Database**
   ```
   Open MySQL and check:
   - Are records being created?
   - Do both users query same database?
   ```

3. **Check User Permissions**
   ```
   Verify both users have access to same project
   Check role-based permissions
   ```

**Solutions:**
- ✅ Refresh pages to see updates
- ✅ Check database is shared (not separate instances)
- ✅ Verify permissions allow cross-user visibility
- ✅ Check backend returns all data (not user-filtered)

---

### Issue: Console Shows No Logs

**Symptoms:**
- Expected logs not appearing
- Silence in console even with errors

**Debug Steps:**

1. **Check Console Filter**
   ```
   In Console tab:
   - Make sure "Hide network" is unchecked
   - Check "Verbose" or "Info" level selected
   - Clear console and try again
   ```

2. **Check Browser Settings**
   ```
   - DevTools might be filtering logs
   - Try in different browser
   - Try Incognito mode
   ```

**Solutions:**
- ✅ Clear console and reload page
- ✅ Check console filter settings
- ✅ Try different browser
- ✅ Look at Network tab instead

---

## 🎯 Success Criteria

Your testing is successful if:

### User Management
1. ✅ Both users can register without errors
2. ✅ Both users can login successfully
3. ✅ Sessions remain active (no auto-logout)
4. ✅ Can logout manually when needed

### Feature Access
1. ✅ Both users can access all features:
   - Boards ✅
   - Backlog ✅
   - Sprints ✅
   - Notifications ✅
   - Workflow ✅
   - Profile ✅
2. ✅ No 401/403 errors on feature access
3. ✅ Console shows clean logs (no red errors)

### Collaboration
1. ✅ Users can create items (boards, issues, sprints)
2. ✅ Users can view each other's work
3. ✅ Changes persist across sessions
4. ✅ Changes visible after refresh
5. ✅ No data loss or conflicts
6. ✅ Notifications work between users

### Permissions
1. ✅ ADMIN can edit workflow
2. ✅ DEVELOPER has appropriate access
3. ✅ Role-based permissions enforced
4. ✅ Users can't break system with permissions

### Data Integrity
1. ✅ All CRUD operations work (Create, Read, Update, Delete)
2. ✅ Data persists in database
3. ✅ No duplicate records
4. ✅ Foreign keys maintained
5. ✅ Transactions complete successfully

---

## 📝 Testing Report Template

After completing testing, document your findings:

```markdown
# Testing Report - Two User Scenario

**Date:** 2026-01-14
**Testers:** [Your Name]
**Duration:** [Time taken]
**Environment:** 
- Backend: localhost:8081
- Frontend: localhost:3000
- Database: MySQL 8.0

---

## FEATURE: Boards

### User: Jaichan (Chrome)
**Status:** ✅ Working / ⚠️ Issues / ❌ Not Working

**Test Results:**
- Create board: ✅ Pass
- View boards: ✅ Pass
- Edit board: ✅ Pass
- Delete board: ✅ Pass

**Issues Found:**
- [None or list issues]

---

### User: Giridhar (Incognito)
**Status:** ✅ Working

**Test Results:**
- Create board: ✅ Pass
- View boards: ✅ Pass

**Issues Found:**
- [None or list issues]

---

## FEATURE: Backlog

### User: Jaichan
**Status:** ✅ Working

**Test Results:**
- Create issue: ✅ Pass
- Assign issue: ✅ Pass
- Move to sprint: ✅ Pass

**Issues Found:**
- [None]

---

### User: Giridhar
**Status:** ✅ Working

**Test Results:**
- View backlog: ✅ Pass
- Create issue: ✅ Pass

**Issues Found:**
- [None]

---

## FEATURE: Sprints

**Status:** ✅ Working

**Test Results:**
- Create sprint: ✅ Pass (Jaichan)
- Start sprint: ✅ Pass (Jaichan)
- View sprint: ✅ Pass (Both)
- Complete sprint: ✅ Pass (Jaichan)

**Issues Found:**
- [None]

---

## FEATURE: Notifications

**Status:** ✅ Working

**Test Results:**
- Assignment notification: ✅ Pass
- @mention notification: ✅ Pass
- Bell icon badge: ✅ Pass
- Mark as read: ✅ Pass

**Issues Found:**
- [None]

---

## FEATURE: Workflow

**Status:** ✅ Working

**Test Results:**
- View workflow: ✅ Pass (Both)
- Edit workflow: ✅ Pass (Jaichan - ADMIN)
- Transitions enforced: ✅ Pass

**Issues Found:**
- [None]

---

## Collaboration Testing

**Status:** ✅ Working

**Test Results:**
- Concurrent access: ✅ Pass
- Data synchronization: ✅ Pass (after refresh)
- No conflicts: ✅ Pass
- Permissions work: ✅ Pass

**Issues Found:**
- [None]

---

## Overall Assessment

**Total Features Tested:** 5
**Features Working:** 5
**Features with Issues:** 0
**Critical Issues:** 0

**Recommendation:** ✅ System ready for use

**Next Steps:**
- [Any follow-up tasks]
- [Features to add]
- [Performance testing if needed]

---

**Sign-off:**
Tester: [Your Name]
Date: [Date]
```

---

## 🚀 Quick Reference Commands

### Start Backend
```powershell
cd C:\STS_Workspace\Taskmanagement\backend
.\mvnw.cmd spring-boot:run
```

### Start Frontend
```powershell
cd C:\STS_Workspace\Taskmanagement\frontend
npm start
```

### Open Test Users
```
Jaichan (Chrome Normal):
http://localhost:3000
Email: jaichanaditya143@gmail.com
Password: jaichan123

Giridhar (Chrome Incognito):
http://localhost:3000
Email: giridhar@example.com
Password: giridhar123
```

### Open Browser Console
```
Windows: F12 or Ctrl+Shift+I
Mac: Cmd+Option+I
```

### Open Incognito Window
```
Windows: Ctrl+Shift+N
Mac: Cmd+Shift+N
```

---

## 📞 Support & Next Steps

### If Testing Successful:
1. ✅ Document all test results
2. ✅ Create test reports
3. ✅ Deploy to staging environment
4. ✅ Plan production deployment

### If Issues Found:
1. ❌ Document all issues with screenshots
2. ❌ Check console logs and network tab
3. ❌ Report to development team
4. ❌ Retest after fixes

### Additional Testing:
- 🔄 Performance testing with more users
- 🔒 Security testing
- 📱 Mobile responsive testing
- 🌐 Cross-browser testing (Firefox, Safari, Edge)

---

## 🎉 Conclusion

This guide helps you thoroughly test the TaskManagement system with two users, ensuring all collaboration features work correctly. Follow the steps systematically, document your findings, and report any issues.

**Happy Testing! 🚀**

---

*Document Version: 1.0*  
*Last Updated: January 14, 2026*  
*Author: TaskManagement Testing Team*

