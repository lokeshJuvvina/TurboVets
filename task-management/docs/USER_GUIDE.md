# User Guide

## Getting Started

### Login

1. Open http://localhost:4200
2. Use test credentials:
   - **Owner**: alice@amazon.com / password123
   - **Admin**: nikhil@amazon.com / password123
   - **Viewer**: sreya@amazon.com / password123

### Dashboard Overview

The dashboard shows:
- **Statistics**: Total tasks, completion rates
- **Organization Selector**: Switch between organizations (Owner/Admin)
- **Kanban Board**: Three columns (To Do, In Progress, Done)

## Task Management

### Creating Tasks

1. Click **"Create Task"** button
2. Fill in task details:
   - **Title**: Task name
   - **Description**: Detailed description
   - **Status**: To Do, In Progress, Done
   - **Priority**: Low, Medium, High, Urgent
   - **Story Points**: Effort estimation (1-13)
   - **Epic/Feature**: Project categorization
   - **Labels**: Comma-separated tags
   - **Due Date**: Task deadline
   - **Assignee**: Team member
   - **Organization**: Which org owns the task

3. Click **"Create Task"**

### Editing Tasks

1. Click **Edit** button on any task card
2. Modify fields as needed
3. Click **"Update Task"**

### Task Status Updates

**Drag & Drop:**
- Drag tasks between columns to change status
- Available for Owners and Admins

**Manual Edit:**
- Use edit modal to change status
- Available for all roles

### Task Filtering

- **Organization Filter**: Select specific organization (Owner/Admin)
- **Status Filter**: Built into Kanban columns
- **Assignee Filter**: See tasks assigned to specific users

## Organization Management

### For Owners

**Create Organization:**
1. Go to **Organizations** page
2. Click **"Create Organization"**
3. Enter organization name
4. Click **"Create"**

**Create Child Organization:**
1. Select parent organization
2. Click **"Create Child Organization"**
3. Enter child organization name
4. Click **"Create"**

**Invite Users:**
1. Select organization
2. Click **"Invite User"**
3. Enter email and select role
4. Click **"Invite"**
5. User receives email with credentials

### For Admins

**Invite Users:**
- Can invite users to assigned organizations only
- Select from available organizations
- Choose role (Admin or Viewer)

**Manage Users:**
- View users in assigned organizations
- Toggle user access (enable/disable)
- Cannot delete users

### For Viewers

- Read-only access to assigned organizations
- Cannot invite users or manage organizations

## User Roles & Permissions

### Owner
- **Full Access**: All organizations and child organizations
- **User Management**: Invite/remove users with any role
- **Organization Management**: Create/delete organizations
- **Task Management**: Full CRUD operations
- **Audit Access**: View system audit logs

### Admin
- **Limited Access**: Assigned child organizations only
- **User Management**: Invite users to assigned organizations
- **Task Management**: Full CRUD within assigned organizations
- **No Organization Management**: Cannot create/delete organizations
- **No Audit Access**: Cannot view audit logs

### Viewer
- **Read-Only**: Assigned organizations only
- **Task Viewing**: Can view tasks but cannot create/edit/delete
- **No User Management**: Cannot invite or manage users
- **No Organization Management**: Cannot create/delete organizations

## Email Invitations

### How It Works

1. Owner/Admin invites user via email
2. System generates temporary credentials
3. Email sent with login details
4. User can login and change password

### Email Content

The invitation email includes:
- Login URL
- Temporary username (email)
- Temporary password
- Organization name
- Role assigned

## Keyboard Shortcuts

- **Ctrl/Cmd + N**: Create new task
- **Ctrl/Cmd + S**: Save task (in edit mode)
- **Escape**: Close modals
- **Tab**: Navigate between form fields

## Troubleshooting

### Common Issues

**Cannot See Tasks:**
- Check organization selector
- Verify user has access to organization
- Contact Owner/Admin for access

**Cannot Edit Tasks:**
- Verify user role (Viewers cannot edit)
- Check if task belongs to accessible organization

**Email Not Received:**
- Check spam folder
- Verify email address is correct
- Contact system administrator

**Drag & Drop Not Working:**
- Only Owners and Admins can drag tasks
- Check browser compatibility
- Try refreshing the page

### Getting Help

- Check the [API Documentation](API.md) for technical details
- Review [Architecture](ARCHITECTURE.md) for system understanding
- Contact system administrator for access issues
