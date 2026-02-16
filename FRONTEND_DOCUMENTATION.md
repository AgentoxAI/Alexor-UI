<div align="center">

# Alexor Dashboard - Frontend Documentation

<img src="client/public/alexor_logo_bg.png" alt="Alexor Logo" width="400"/>

> **Comprehensive documentation for the Alexor AI Voice Agent Platform Frontend**

</div>

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Setup & Installation](#setup--installation)
- [Environment Configuration](#environment-configuration)
- [Authentication & Security](#authentication--security)
- [Pages & Features](#pages--features)
- [API Integration](#api-integration)
- [Component Library](#component-library)
- [Deployment](#deployment)
- [Contributing](#contributing)

---

## Overview

Alexor Dashboard is a modern, feature-rich web application for managing AI voice agents, campaigns, contacts, and monitoring call analytics. Built with React, TypeScript, and Tailwind CSS, it provides an intuitive interface for businesses to create and manage AI-powered voice communication systems.

### Key Features

- **AI Voice Agent Management**: Create, configure, and deploy AI voice agents
- **Campaign Management**: Design and execute voice call campaigns
- **Contact Management**: Organize and manage contact lists
- **Real-time Monitoring**: Track call logs and analytics
- **Knowledge Base**: Upload and manage AI training documents
- **Calendar Integration**: Google Calendar, Outlook, and Zoho integrations
- **Twilio Integration**: Manage phone numbers and SIP trunks
- **Admin Tools**: Audit logs and system monitoring

---

## Architecture

### Application Structure

```
AgentoxDashboard/
├── client/                    # Frontend application
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   │   ├── ui/          # Shadcn UI components
│   │   │   ├── layout/      # Layout components
│   │   │   └── *.tsx        # Feature components
│   │   ├── pages/           # Page components
│   │   ├── hooks/           # Custom React hooks
│   │   ├── lib/             # Utility functions
│   │   ├── config/          # Configuration files
│   │   └── App.tsx          # Main application component
│   └── public/              # Static assets
├── server/                   # Backend API (Python/Flask)
└── package.json             # Dependencies and scripts
```

### Architecture Diagram

```mermaid
graph TB
    subgraph "Frontend Application"
        A[Landing Page] --> B{Authentication}
        B -->|Login| C[Dashboard]
        B -->|Register| C
        
        C --> D[Agents Management]
        C --> E[Campaigns]
        C --> F[Contacts]
        C --> G[Monitoring]
        C --> H[Knowledge Base]
        C --> I[Workflows]
        C --> J[Settings]
        C --> K[Admin Tools]
        
        D --> D1[Create Agent]
        D --> D2[Configure Agent]
        D --> D3[Test Agent]
        
        E --> E1[Create Campaign]
        E --> E2[Manage Campaigns]
        E --> E3[Campaign Analytics]
        
        F --> F1[Contact Lists]
        F --> F2[Import Contacts]
        F --> F3[Manage Contacts]
        
        G --> G1[Call Logs]
        G --> G2[AI Call Status]
        G --> G3[Analytics]
        
        H --> H1[Upload Documents]
        H --> H2[Manage Knowledge]
        H --> H3[Assign to Agents]
        
        I --> I1[Google Calendar]
        I --> I2[Outlook Calendar]
        I --> I3[Zoho Integration]
        I --> I4[Twilio Setup]
        
        J --> J1[Profile Settings]
        J --> J2[API Keys]
        J --> J3[Billing]
        
        K --> K1[Audit Logs]
    end
    
    subgraph "API Layer"
        L[API Client]
        M[Bearer Token Auth]
        N[fetchWithAuth Utility]
    end
    
    subgraph "Backend Services"
        O[Flask API Server]
        P[Database]
        Q[External APIs]
    end
    
    D1 --> L
    D2 --> L
    E1 --> L
    E2 --> L
    F1 --> L
    F2 --> L
    G1 --> L
    H1 --> L
    I1 --> L
    I2 --> L
    I3 --> L
    I4 --> L
    J1 --> L
    K1 --> L
    
    L --> M
    M --> N
    N --> O
    O --> P
    O --> Q
```

### Component Architecture

```mermaid
graph LR
    subgraph "UI Components"
        A[Shadcn UI Library]
        B[Custom Components]
        C[Layout Components]
    end
    
    subgraph "State Management"
        D[React Hooks]
        E[TanStack Query]
        F[Local Storage]
    end
    
    subgraph "Routing"
        G[Wouter Router]
        H[Protected Routes]
        I[Public Routes]
    end
    
    subgraph "Styling"
        J[Tailwind CSS]
        K[CSS Variables]
        L[Animations]
    end
    
    A --> B
    B --> C
    D --> E
    E --> F
    G --> H
    G --> I
    J --> K
    K --> L
```

### Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as Auth Context
    participant API as Backend API
    participant LS as Local Storage
    
    U->>F: Navigate to /auth
    F->>U: Display Login Form
    U->>F: Submit Credentials
    F->>API: POST /api/auth/login
    API->>API: Validate Credentials
    API->>F: Return {user, token}
    F->>A: Update Auth Context
    A->>LS: Store User Data
    F->>U: Redirect to /dashboard
    
    Note over F,API: Subsequent API Calls
    U->>F: Perform Action
    F->>A: Get Token
    A->>LS: Retrieve Token
    F->>API: API Call + Bearer Token
    API->>API: Validate Token
    alt Token Valid
        API->>F: Return Data
        F->>U: Display Result
    else Token Invalid/Expired
        API->>F: 401 Unauthorized
        F->>LS: Clear User Data
        F->>U: Redirect to /auth
    end
```

---

## Technology Stack

### Core Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | 19.2.0 | UI Framework |
| **TypeScript** | 5.6.3 | Type Safety |
| **Vite** | 7.1.9 | Build Tool & Dev Server |
| **Tailwind CSS** | 4.1.14 | Styling Framework |
| **Wouter** | 3.3.5 | Routing |
| **TanStack Query** | 5.60.5 | Data Fetching & Caching |

### UI Component Libraries

- **Radix UI**: Headless UI primitives for accessibility
- **Shadcn UI**: Pre-built, customizable components
- **Lucide React**: Icon library
- **Recharts**: Data visualization
- **Framer Motion**: Animations

### Form & Validation

- **React Hook Form**: Form state management
- **Zod**: Schema validation
- **@hookform/resolvers**: Form validation integration

### Additional Libraries

- **date-fns**: Date manipulation
- **sonner**: Toast notifications
- **embla-carousel-react**: Carousel component
- **class-variance-authority**: Component variants

---

## Setup & Installation

### Prerequisites

- **Node.js**: v18+ or v20+
- **npm**: v8+ or v9+
- **Python**: 3.9+ (for backend)

### Local Development Setup

1. **Clone the Repository**
   ```bash
   git clone <repository-url>
   cd AgentoxDashboard
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment**
   
   Create `.env.development` file:
   ```env
   VITE_API_URL=http://127.0.0.1:5001
   ```

4. **Start Development Server**
   ```bash
   npm run dev
   ```
   
   The application will be available at `http://localhost:5000`

### Production Build & Deployment

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Production Environment**
   
   Create `.env.production` file:
   ```env
   VITE_API_URL=https://yourdomain.com
   ```

3. **Build the Application**
   ```bash
   npm run build
   ```
   
   This creates an optimized production build in the `dist/` directory.

4. **Start Production Server**
   ```bash
   npm start
   ```
   
   Or using PM2 for process management:
   ```bash
   pm2 start npm --name "alexor-dashboard" -- start
   ```

5. **PM2 Management Commands**
   ```bash
   # View logs
   pm2 logs alexor-dashboard
   
   # Restart application
   pm2 restart alexor-dashboard
   
   # Stop application
   pm2 stop alexor-dashboard
   
   # Delete from PM2
   pm2 delete alexor-dashboard
   
   # Save PM2 configuration
   pm2 save
   
   # Setup PM2 to start on system boot
   pm2 startup
   ```

### Available Scripts

| Script | Command | Description |
|--------|---------|-------------|
| **dev** | `npm run dev` | Start development server on port 5000 |
| **build** | `npm run build` | Build production bundle |
| **start** | `npm start` | Start production server |
| **check** | `npm run check` | Run TypeScript type checking |

---

## Environment Configuration

### Environment Variables

The application uses Vite's environment variable system. Variables must be prefixed with `VITE_` to be exposed to the client.

#### Development (`.env.development`)

```env
# API Base URL for local development
VITE_API_URL=http://127.0.0.1:5001
```

#### Production (`.env.production`)

```env
# API Base URL for production
VITE_API_URL=https://yourdomain.com
```

### API Configuration

The API configuration is centralized in `client/src/config/api.ts`:

```typescript
// API Base URL with fallback
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5001';

// Helper function to build API URLs
export function buildApiUrl(path: string): string {
  return `${API_BASE_URL}${path}`;
}

// Google OAuth Configuration
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
```

### Usage in Components

```typescript
import { API_BASE_URL } from '@/config/api';

// Example API call
const response = await fetchWithAuth(`${API_BASE_URL}/api/agents`);
```

---

## Authentication & Security

### Bearer Token Authentication

All API requests (except login/register) require a Bearer token for authentication.

#### Token Storage

User data and tokens are stored in `localStorage`:

```typescript
// Stored structure
{
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "name": "User Name"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### Authentication Context

The `useAuth` hook provides authentication state and methods:

```typescript
import { useAuth } from '@/hooks/use-auth';

function Component() {
  const { user, isLoading, loginMutation, logoutMutation } = useAuth();
  
  // user: Current user object or null
  // isLoading: Boolean indicating auth state loading
  // loginMutation: Function to login
  // logoutMutation: Function to logout
}
```

#### Authenticated API Requests

The `fetchWithAuth` utility automatically adds Bearer tokens:

```typescript
import { fetchWithAuth } from '@/lib/api-utils';

// Automatically includes: Authorization: Bearer <token>
const response = await fetchWithAuth('/api/endpoint', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data)
});
```

#### Token Expiry Handling

When a token expires (401 response):
1. User data is cleared from `localStorage`
2. Session storage is cleared
3. User is redirected to `/auth` page
4. Error message is displayed

```typescript
// Automatic handling in fetchWithAuth
if (response.status === 401) {
  localStorage.removeItem('user');
  sessionStorage.clear();
  window.location.href = '/auth';
  throw new Error('Session expired. Please login again.');
}
```

### Protected Routes

Routes are protected using the `ProtectedRoute` component:

```typescript
function ProtectedRoute({ path, component }: RouteProps) {
  const { user, isLoading } = useAuth();
  
  if (isLoading) return <div>Loading...</div>;
  if (!user) {
    setLocation('/auth');
    return null;
  }
  
  return <Route path={path} component={component} />;
}
```

### Security Best Practices

1. **Token Storage**: Tokens are stored in `localStorage` (consider `httpOnly` cookies for enhanced security)
2. **HTTPS**: Always use HTTPS in production
3. **Token Expiry**: Implement token refresh mechanism
4. **Input Validation**: All forms use Zod schema validation
5. **XSS Protection**: React's built-in XSS protection
6. **CSRF Protection**: Implement CSRF tokens for state-changing operations

---

## Pages & Features

### 1. Landing Page (`/`)

**File**: `client/src/pages/Landing.tsx`

**Purpose**: Public homepage showcasing Alexor platform features

**Features**:
- Hero section with call-to-action
- Feature highlights
- Product demonstrations
- Navigation to authentication

**APIs**: None (static content)

**Access**: Public

---

### 2. Authentication Page (`/auth`)

**File**: `client/src/pages/auth-page.tsx`

**Purpose**: User login and registration

**Features**:
- **Login Tab**:
  - Email and password authentication
  - Google OAuth sign-in
  - "Remember me" option
  - Forgot password link
  
- **Register Tab**:
  - Email, name, and password registration
  - Google OAuth sign-up
  - Terms acceptance

**APIs**:

| Endpoint | Method | Payload | Response |
|----------|--------|---------|----------|
| `/api/auth/login` | POST | `{email, password}` | `{user, token}` |
| `/api/auth/register` | POST | `{email, password, name}` | `{user, token}` |
| `/api/auth/google` | POST | `{credential}` | `{user, token}` |

**Access**: Public

---

### 3. Dashboard (`/dashboard`)

**File**: `client/src/pages/dashboard.tsx`

**Purpose**: Main dashboard with analytics and quick actions

**Features**:
- **Statistics Cards**:
  - Total Agents
  - Active Campaigns
  - Total Contacts
  - Calls This Month
  
- **Charts**:
  - Call volume trends (line chart)
  - Campaign performance (bar chart)
  - Agent distribution (pie chart)
  
- **Quick Actions**:
  - Create new agent
  - Start campaign
  - Add contacts
  - View monitoring

**APIs**:

| Endpoint | Method | Payload | Response |
|----------|--------|---------|----------|
| `/api/users/{userId}/dashboard` | GET | - | `{stats, charts}` |

**Access**: Protected (requires authentication)

---

### 4. Agents Management (`/agents`)

**File**: `client/src/pages/agents.tsx`

**Purpose**: Create and manage AI voice agents

**Features**:
- **Agent List**:
  - Table view with agent details
  - Search and filter
  - Sort by name, type, status
  
- **Create Agent**:
  - Agent name and description
  - Voice selection (male/female)
  - System prompt configuration
  - Knowledge base assignment
  - Type selection (voice/inbound)
  
- **Agent Actions**:
  - Edit agent configuration
  - Test agent (web call)
  - Delete agent
  - Set as inbound agent
  - View agent details

**APIs**:

| Endpoint | Method | Payload | Response |
|----------|--------|---------|----------|
| `/api/agents` | GET | - | `[{id, name, voice, ...}]` |
| `/api/agents` | POST | `{name, voice, prompt, knowledge_bases}` | `{id, ...}` |
| `/api/agents/{id}` | PUT | `{name, voice, prompt, ...}` | `{id, ...}` |
| `/api/agents/{id}` | DELETE | - | `{success: true}` |
| `/api/users/{userId}/knowledge-bases` | GET | - | `[{id, name, ...}]` |

**Payload Example (Create Agent)**:
```json
{
  "name": "Sales Agent",
  "voice": "male",
  "system_prompt": "You are a helpful sales assistant...",
  "knowledge_bases": ["kb-id-1", "kb-id-2"],
  "type": "voice"
}
```

**Response Example**:
```json
{
  "id": "agent-123",
  "name": "Sales Agent",
  "voice": "male",
  "system_prompt": "You are a helpful sales assistant...",
  "knowledge_bases": ["kb-id-1", "kb-id-2"],
  "type": "voice",
  "created_at": "2026-02-12T10:00:00Z"
}
```

**Access**: Protected

---

### 5. Campaigns (`/campaigns`)

**File**: `client/src/pages/campaigns.tsx`

**Purpose**: Create and manage voice call campaigns

**Features**:
- **Campaign List**:
  - Table with campaign details
  - Status indicators (active, paused, completed)
  - Progress tracking
  
- **Create Campaign**:
  - Campaign name and description
  - Agent selection
  - Contact list selection
  - Schedule configuration
  - Call settings
  
- **Campaign Actions**:
  - Start/pause/stop campaign
  - Edit campaign
  - View analytics
  - Delete campaign

**APIs**:

| Endpoint | Method | Payload | Response |
|----------|--------|---------|----------|
| `/api/users/{userId}/campaigns` | GET | - | `[{id, name, status, ...}]` |
| `/api/users/{userId}/campaigns` | POST | `{name, agent_id, contact_list_id, ...}` | `{id, ...}` |
| `/api/users/{userId}/campaigns/{id}` | PUT | `{name, status, ...}` | `{id, ...}` |
| `/api/users/{userId}/campaigns/{id}` | DELETE | - | `{success: true}` |

**Payload Example (Create Campaign)**:
```json
{
  "name": "Q1 Sales Campaign",
  "description": "Outreach to potential customers",
  "agent_id": "agent-123",
  "contact_list_id": "list-456",
  "schedule": {
    "start_date": "2026-02-15",
    "end_date": "2026-03-15",
    "time_slots": ["09:00-12:00", "14:00-17:00"]
  },
  "settings": {
    "max_retries": 3,
    "retry_interval": 3600
  }
}
```

**Access**: Protected

---

### 6. Contacts (`/contacts`)

**File**: `client/src/pages/contacts.tsx`

**Purpose**: Manage contact lists and individual contacts

**Features**:
- **Contact Lists**:
  - Create and manage lists
  - View list statistics
  - Delete lists
  
- **Contacts Table**:
  - View all contacts in a list
  - Search and filter
  - Pagination
  
- **Import Contacts**:
  - CSV file upload
  - Column mapping
  - Validation
  
- **Add Contact**:
  - Manual contact entry
  - Name, phone, email, metadata

**APIs**:

| Endpoint | Method | Payload | Response |
|----------|--------|---------|----------|
| `/api/users/{userId}/contact-lists` | GET | - | `[{id, name, count, ...}]` |
| `/api/users/{userId}/contact-lists` | POST | `{name}` | `{id, name, ...}` |
| `/api/users/{userId}/contact-lists/{id}` | DELETE | - | `{success: true}` |
| `/api/users/{userId}/contact-lists/{id}/contacts` | GET | `?page=1&per_page=10` | `{contacts: [...], total}` |
| `/api/users/{userId}/contact-lists/{id}/contacts` | POST | `{name, phone, email, ...}` | `{id, ...}` |
| `/api/users/{userId}/contact-lists/{id}/import` | POST | `FormData(file)` | `{imported: 100, errors: []}` |

**Payload Example (Import Contacts)**:
```typescript
const formData = new FormData();
formData.append('file', csvFile);
formData.append('mapping', JSON.stringify({
  name: 'Name',
  phone: 'Phone Number',
  email: 'Email'
}));
```

**Access**: Protected

---

### 7. Monitoring (`/monitoring`)

**File**: `client/src/pages/monitoring.tsx`

**Purpose**: View call logs and analytics

**Features**:
- **Call Logs Table**:
  - Timestamp
  - Contact name and phone
  - Agent name
  - Duration
  - Status (completed, failed, in-progress)
  - AI Call Status (summary)
  
- **Filters**:
  - Date range
  - Agent filter
  - Status filter
  - Search by contact
  
- **Pagination**: 10 calls per page

- **Call Details**:
  - View full call transcript
  - Listen to recording
  - View metadata

**APIs**:

| Endpoint | Method | Payload | Response |
|----------|--------|---------|----------|
| `/api/users/{userId}/calls` | GET | `?page=1&per_page=10` | `{calls: [...], total}` |

**Response Example**:
```json
{
  "calls": [
    {
      "id": "call-123",
      "timestamp": "2026-02-12T10:30:00Z",
      "contact_name": "John Doe",
      "contact_phone": "+1234567890",
      "agent_name": "Sales Agent",
      "duration": 180,
      "status": "completed",
      "call_status": "Customer interested in product demo",
      "transcript": "...",
      "recording_url": "https://..."
    }
  ],
  "total": 150
}
```

**Access**: Protected

---

### 8. Knowledge Base (`/knowledge-base`)

**Files**: 
- `client/src/pages/knowledge-base.tsx`
- `client/src/pages/knowledge-base-create.tsx`

**Purpose**: Upload and manage documents for AI training

**Features**:
- **Knowledge Base List**:
  - View all knowledge bases
  - Search and filter
  - Delete knowledge bases
  
- **Create Knowledge Base**:
  - Name and description
  - File upload (PDF, TXT, DOCX)
  - Multiple file support
  - Processing status
  
- **Assign to Agents**:
  - Select agents to use knowledge base
  - Bulk assignment

**APIs**:

| Endpoint | Method | Payload | Response |
|----------|--------|---------|----------|
| `/api/users/{userId}/knowledge-bases` | GET | - | `[{id, name, files, ...}]` |
| `/api/users/{userId}/knowledge-bases` | POST | `FormData(files, name, description)` | `{id, ...}` |
| `/api/users/{userId}/knowledge-bases/{id}` | DELETE | - | `{success: true}` |
| `/api/users/{userId}/knowledge-bases/{id}/assign` | POST | `{agent_ids: [...]}` | `{success: true}` |

**Payload Example (Create Knowledge Base)**:
```typescript
const formData = new FormData();
formData.append('name', 'Product Documentation');
formData.append('description', 'All product manuals and guides');
formData.append('files', file1);
formData.append('files', file2);
```

**Access**: Protected

---

### 9. Workflows (`/workflows`)

**File**: `client/src/pages/workflows.tsx`

**Purpose**: Integration hub for external services

**Features**:
- **Integration Cards**:
  - Google Calendar
  - Outlook Calendar
  - Zoho CRM
  - Twilio
  
- **Quick Setup**:
  - One-click navigation to integration pages
  - Status indicators
  - Configuration links

**APIs**: None (navigation only)

**Access**: Protected

---

### 10. Google Calendar Integration (`/workflows/google-calendar`)

**File**: `client/src/pages/google-calendar-config.tsx`

**Purpose**: Configure Google Calendar integration for scheduling

**Features**:
- **OAuth Connection**:
  - Connect Google account
  - Authorization flow
  - Token management
  
- **Configuration**:
  - Working hours setup
  - Time zone selection
  - Agent assignment
  - Event type configuration
  
- **Event Display**:
  - Upcoming scheduled calls
  - Calendar sync status

**APIs**:

| Endpoint | Method | Payload | Response |
|----------|--------|---------|----------|
| `/api/users/{userId}/integrations/google-calendar/auth` | GET | - | `{auth_url}` |
| `/api/users/{userId}/integrations/google-calendar/callback` | POST | `{code}` | `{success: true}` |
| `/api/users/{userId}/integrations/google-calendar/config` | POST | `{working_hours, agent_id, ...}` | `{id, ...}` |
| `/api/users/{userId}/integrations/google-calendar/events` | GET | - | `[{id, title, start, ...}]` |

**Access**: Protected

---

### 11. Outlook Calendar Integration (`/workflows/outlook-calendar`)

**File**: `client/src/pages/outlook-calendar-config.tsx`

**Purpose**: Configure Outlook Calendar integration

**Features**: Similar to Google Calendar integration

**APIs**: Similar to Google Calendar with `/outlook-calendar/` endpoints

**Access**: Protected

---

### 12. Zoho Integration (`/workflows/zoho`)

**File**: `client/src/pages/zoho-config.tsx`

**Purpose**: Configure Zoho CRM integration

**Features**:
- OAuth connection to Zoho
- CRM data sync configuration
- Contact import from Zoho
- Lead management

**APIs**:

| Endpoint | Method | Payload | Response |
|----------|--------|---------|----------|
| `/api/users/{userId}/integrations/zoho/auth` | GET | - | `{auth_url}` |
| `/api/users/{userId}/integrations/zoho/callback` | POST | `{code}` | `{success: true}` |
| `/api/users/{userId}/integrations/zoho/sync` | POST | `{entity_types: [...]}` | `{synced: 100}` |

**Access**: Protected

---

### 13. Twilio Integration (`/workflows/twilio`)

**File**: `client/src/pages/twilio.tsx`

**Purpose**: Configure Twilio phone numbers and SIP trunks

**Features**:
- **Phone Number Management**:
  - Purchase phone numbers
  - View owned numbers
  - Release numbers
  
- **SIP Trunk Configuration**:
  - Create SIP trunks
  - Configure inbound/outbound settings
  - Manage credentials

**APIs**:

| Endpoint | Method | Payload | Response |
|----------|--------|---------|----------|
| `/api/users/{userId}/twilio/phone-numbers` | GET | - | `[{number, sid, ...}]` |
| `/api/users/{userId}/twilio/phone-numbers/purchase` | POST | `{area_code, country}` | `{number, sid}` |
| `/api/users/{userId}/twilio/sip-trunks` | GET | - | `[{sid, name, ...}]` |
| `/api/users/{userId}/twilio/sip-trunks` | POST | `{name, config}` | `{sid, ...}` |

**Access**: Protected

---

### 14. Settings (`/settings`)

**File**: `client/src/pages/settings.tsx`

**Purpose**: User account and application settings

**Features**:
- **Profile Settings**:
  - Update name and email
  - Change password
  - Profile picture
  
- **API Keys**:
  - Generate API keys
  - View and revoke keys
  - Usage statistics
  
- **Billing**:
  - View subscription plan
  - Payment method
  - Billing history
  - Upgrade/downgrade
  
- **Notifications**:
  - Email preferences
  - SMS alerts
  - Webhook configuration

**APIs**:

| Endpoint | Method | Payload | Response |
|----------|--------|---------|----------|
| `/api/users/{userId}/profile` | GET | - | `{name, email, ...}` |
| `/api/users/{userId}/profile` | PUT | `{name, email}` | `{id, ...}` |
| `/api/users/{userId}/password` | PUT | `{old_password, new_password}` | `{success: true}` |
| `/api/users/{userId}/api-keys` | GET | - | `[{id, key, ...}]` |
| `/api/users/{userId}/api-keys` | POST | `{name}` | `{id, key}` |
| `/api/users/{userId}/api-keys/{id}` | DELETE | - | `{success: true}` |

**Access**: Protected

---

### 15. Admin Audit Logs (`/audit-logs`)

**File**: `client/src/pages/audit-logs.tsx`

**Purpose**: Admin-only page for viewing API audit logs

**Features**:
- **Filters**:
  - Endpoint filter
  - HTTP method (GET, POST, PUT, DELETE)
  - Status code
  - Time range (All Time, Last 30 Minutes, Last 5 Hours, Last 24 Hours, Custom Range)
  - Errors only checkbox
  - Records per page selector
  
- **Logs Table**:
  - Timestamp (PKT timezone)
  - HTTP Method
  - Endpoint
  - Status Code (color-coded)
  - Expandable payload details
  
- **Actions**:
  - Apply Filters button
  - Clear Filters button
  - Refresh button
  
- **Pagination**: Customizable records per page

**APIs**:

| Endpoint | Method | Payload | Response |
|----------|--------|---------|----------|
| `/api/admin/logs` | POST | See below | `{logs: [...], total_pages}` |

**Payload Example**:
```json
{
  "email": "admin@agentox.ai",
  "page": 1,
  "per_page": 10,
  "endpoint": "/api/agents",
  "method": "POST",
  "status": "200",
  "errors": false,
  "time": "24h"
}
```

**Time Parameter Options**:
- `"all"`: All time
- `"30m"`: Last 30 minutes
- `"5h"`: Last 5 hours
- `"24h"`: Last 24 hours
- `"2026-02-12 10:00:00&2026-02-12 18:00:00"`: Custom range

**Response Example**:
```json
{
  "logs": [
    {
      "timestamp": "2026-02-12 15:30:00",
      "method": "POST",
      "endpoint": "/api/agents",
      "status_code": 200,
      "request_payload": {"name": "Test Agent"},
      "response_payload": {"id": "agent-123", "name": "Test Agent"}
    }
  ],
  "total_pages": 5
}
```

**Access**: Protected (Admin only - not shown in sidebar)

---

### 16. Web Call (`/web-call`)

**File**: `client/src/pages/web-call.tsx`

**Purpose**: Test AI agents with web-based calls

**Features**:
- Agent selection
- Initiate voice call in browser
- Real-time conversation
- Call controls (mute, end call)

**APIs**:

| Endpoint | Method | Payload | Response |
|----------|--------|---------|----------|
| `/api/agents/{id}/web-call` | POST | - | `{session_id, websocket_url}` |

**Access**: Protected

---

### 17. Privacy Policy (`/privacy-policy`)

**File**: `client/src/pages/privacy-policy.tsx`

**Purpose**: Display privacy policy

**Access**: Public

---

### 18. Terms of Service (`/terms-of-service`)

**File**: `client/src/pages/terms-of-service.tsx`

**Purpose**: Display terms of service

**Access**: Public

---

### 19. Forgot Password (`/forgot-password`)

**File**: `client/src/pages/forgot-password.tsx`

**Purpose**: Password reset flow

**Features**:
- Email input
- Send reset link
- Reset confirmation

**APIs**:

| Endpoint | Method | Payload | Response |
|----------|--------|---------|----------|
| `/api/auth/forgot-password` | POST | `{email}` | `{success: true}` |
| `/api/auth/reset-password` | POST | `{token, new_password}` | `{success: true}` |

**Access**: Public

---

## API Integration

### API Client Architecture

```mermaid
graph TD
    A[Component] --> B[API Call]
    B --> C{fetchWithAuth}
    C --> D[Get Token from localStorage]
    D --> E[Add Authorization Header]
    E --> F[Make HTTP Request]
    F --> G{Response Status}
    G -->|200-299| H[Return Data]
    G -->|401| I[Clear Storage]
    I --> J[Redirect to /auth]
    G -->|Other Error| K[Throw Error]
    H --> A
    K --> A
```

### fetchWithAuth Utility

**Location**: `client/src/lib/api-utils.ts`

**Purpose**: Centralized API request handler with automatic token management

**Features**:
- Automatic Bearer token injection
- 401 error handling (auto-logout)
- Token expiry detection
- Consistent error handling

**Usage**:
```typescript
import { fetchWithAuth } from '@/lib/api-utils';

// GET request
const response = await fetchWithAuth('/api/endpoint');
const data = await response.json();

// POST request
const response = await fetchWithAuth('/api/endpoint', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ key: 'value' })
});
```

### Common API Patterns

#### 1. Fetching Data with TanStack Query

```typescript
import { useQuery } from '@tanstack/react-query';
import { fetchWithAuth } from '@/lib/api-utils';

function useAgents() {
  return useQuery({
    queryKey: ['agents'],
    queryFn: async () => {
      const response = await fetchWithAuth('/api/agents');
      return response.json();
    }
  });
}
```

#### 2. Mutations (Create/Update/Delete)

```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query';

function useCreateAgent() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data) => {
      const response = await fetchWithAuth('/api/agents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agents'] });
    }
  });
}
```

#### 3. File Upload

```typescript
const formData = new FormData();
formData.append('file', file);
formData.append('name', 'Document Name');

const response = await fetchWithAuth('/api/upload', {
  method: 'POST',
  body: formData // Don't set Content-Type header for FormData
});
```

### API Response Formats

#### Success Response
```json
{
  "id": "resource-id",
  "name": "Resource Name",
  "created_at": "2026-02-12T10:00:00Z",
  ...
}
```

#### Error Response
```json
{
  "error": "Error message",
  "details": "Detailed error information"
}
```

#### Paginated Response
```json
{
  "data": [...],
  "page": 1,
  "per_page": 10,
  "total": 100,
  "total_pages": 10
}
```

---

## Component Library

### Shadcn UI Components

The application uses Shadcn UI, a collection of re-usable components built with Radix UI and Tailwind CSS.

**Location**: `client/src/components/ui/`

**Available Components** (55 components):

| Component | Purpose | Usage |
|-----------|---------|-------|
| **Button** | Clickable buttons | Actions, forms, navigation |
| **Input** | Text input fields | Forms, search |
| **Select** | Dropdown selection | Filters, forms |
| **Table** | Data tables | Lists, data display |
| **Card** | Content containers | Sections, widgets |
| **Dialog** | Modal dialogs | Confirmations, forms |
| **Toast** | Notifications | Success/error messages |
| **Form** | Form components | Data entry |
| **Checkbox** | Boolean input | Selections, filters |
| **Label** | Form labels | Input descriptions |
| **Tabs** | Tabbed interface | Content organization |
| **Avatar** | User avatars | Profile display |
| **Badge** | Status indicators | Tags, labels |
| **Alert** | Alert messages | Warnings, info |
| **Progress** | Progress bars | Loading states |
| **Skeleton** | Loading placeholders | Content loading |

### Custom Components

**Location**: `client/src/components/`

| Component | File | Purpose |
|-----------|------|---------|
| **DashboardLayout** | `layout/DashboardLayout.tsx` | Main app layout with sidebar |
| **Navbar** | `Navbar.tsx` | Landing page navigation |
| **Hero** | `Hero.tsx` | Landing page hero section |
| **Features** | `Features.tsx` | Feature showcase |

### Component Usage Example

```typescript
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

function MyComponent() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Form Title</CardTitle>
      </CardHeader>
      <CardContent>
        <Input placeholder="Enter text" />
        <Button>Submit</Button>
      </CardContent>
    </Card>
  );
}
```

---

## Deployment

### Production Deployment Checklist

- [ ] Configure `.env.production` with production API URL
- [ ] Run `npm install` to install dependencies
- [ ] Run `npm run build` to create production bundle
- [ ] Test the build locally with `npm start`
- [ ] Deploy `dist/` directory to hosting service
- [ ] Configure reverse proxy (Nginx/Apache) if needed
- [ ] Set up SSL certificate (Let's Encrypt recommended)
- [ ] Configure PM2 for process management
- [ ] Set up monitoring and logging
- [ ] Configure backup strategy

### Nginx Configuration Example

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    
    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;
    
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    
    root /path/to/AgentoxDashboard/dist;
    index index.html;
    
    # Frontend routes
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # API proxy
    location /api {
        proxy_pass http://localhost:5001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### PM2 Ecosystem File

Create `ecosystem.config.js`:

```javascript
module.exports = {
  apps: [{
    name: 'alexor-dashboard',
    script: 'npm',
    args: 'start',
    cwd: '/path/to/AgentoxDashboard',
    env: {
      NODE_ENV: 'production'
    },
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G'
  }]
};
```

Deploy with:
```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

---

## Contributing

### Development Workflow

1. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make changes and test**
   ```bash
   npm run dev
   npm run check  # Type checking
   ```

3. **Commit changes**
   ```bash
   git add .
   git commit -m "feat: add new feature"
   ```

4. **Push and create PR**
   ```bash
   git push origin feature/your-feature-name
   ```

### Code Style Guidelines

- **TypeScript**: Use strict typing, avoid `any`
- **Components**: Functional components with hooks
- **Naming**: PascalCase for components, camelCase for functions
- **File Structure**: One component per file
- **Imports**: Use absolute imports with `@/` prefix
- **Styling**: Use Tailwind CSS classes

### Testing

- Write unit tests for utility functions
- Test API integration with mock data
- Test component rendering and interactions
- Verify responsive design on multiple devices

---

## License

MIT License - See LICENSE file for details

---

## Support

For questions, issues, or contributions:
- **GitHub Issues**: [Repository Issues](https://github.com/your-repo/issues)
- **Documentation**: This file
- **Email**: support@agentox.ai

---

**Last Updated**: February 12, 2026
**Version**: 1.0.0
