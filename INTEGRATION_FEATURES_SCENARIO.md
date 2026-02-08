# IntegrationService Features & Usage Scenario

## 1. Where IntegrationService Features Are Useful

The `IntegrationService` in your backend automates workflow updates and status changes in response to events from external DevOps tools. Here’s how each feature is useful:

- **handleCommitMessage**: Updates issue status to DONE and logs a commit when a commit message references an issue key (e.g., `PROJ-123`). Useful for auto-closing issues when developers push code.
- **handlePullRequest**: Moves issue status to IN_PROGRESS and logs a commit when a pull request title references an issue key. Useful for tracking work started via PRs.
- **processGithubEvent**: Handles GitHub webhook events (pushes, pull requests) to update issues based on commit messages or PR titles.
- **processJenkinsEvent**: Updates issues when Jenkins build jobs run, e.g., marking issues as failed if a build fails.
- **proceesDockerEvent**: Updates issues based on Docker events (container start, die, pull, build), e.g., marking deployment or failure statuses.

These features are useful for:
- Automating status transitions in the workflow based on developer actions.
- Keeping the TaskManagement board in sync with real-world DevOps activity.
- Reducing manual updates by users.

## 2. Scenario: Jaichan & Giridhar Use Integration Features

### Background
- Jaichan and Giridhar are developers working on the `TaskManagement` project.
- The project uses GitHub for source control, Jenkins for CI, and Docker for deployments.
- The workflow statuses are: `project start`, `project inprogress`, `project completed`, `not completed`.

### Step-by-Step Scenario

#### 1. Jaichan Starts Working on Issue PROJ-101
- Jaichan creates a branch and opens a Pull Request titled `PROJ-101: Implement login feature`.
- **IntegrationService** detects the PR title, extracts `PROJ-101`, and moves the issue status to `IN_PROGRESS`.
- The board updates: `project start` → `project inprogress` for PROJ-101.

#### 2. Giridhar Pushes a Commit to Close the Issue
- Giridhar pushes a commit with the message `PROJ-101: Fix login bug and finalize implementation`.
- **IntegrationService** detects the commit message, extracts `PROJ-101`, and moves the issue status to `DONE` (project completed).
- The board updates: `project inprogress` → `project completed` for PROJ-101.

#### 3. Jenkins Build Fails for the Issue
- Jenkins runs a build for the branch related to `PROJ-101` and the build fails.
- **IntegrationService** receives the Jenkins event, extracts `PROJ-101`, and logs a comment about the build failure.
- The board may show a notification or status update for PROJ-101.

#### 4. Docker Deployment Starts and Fails
- A Docker container is started for the deployment of `PROJ-101`.
- **IntegrationService** receives the Docker event, updates the issue status to `DEPLOYMENT`.
- If the container crashes (`die` event), the status is updated to `BLOCKS` and a comment is logged.

### Summary Table
| User      | Action                                 | Integration Triggered      | Board Status Change           |
|-----------|----------------------------------------|---------------------------|-------------------------------|
| Jaichan   | Opens PR with issue key in title       | handlePullRequest         | start → inprogress            |
| Giridhar  | Pushes commit with issue key           | handleCommitMessage       | inprogress → completed        |
| Jenkins   | Build fails for issue branch           | processJenkinsEvent       | (logs failure, notifies)      |
| Docker    | Container starts/dies for deployment   | proceesDockerEvent        | inprogress → deployment/blocks|

---

This scenario can be used as a guide for implementing the frontend, showing real-time updates and notifications based on integration events.
