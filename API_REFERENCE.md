<div align="center">

# Alexor Dashboard - API Reference

<img src="client/public/alexor_logo_bg.png" alt="Alexor Logo" width="400"/>

</div>

## Base Configuration

```typescript
// API Base URL
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5001';

// All requests require Bearer token (except auth endpoints)
Authorization: Bearer <token>
```

## Authentication Endpoints

### POST `/api/auth/login`

Login with email and password.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "user": {
    "id": "user-123",
    "email": "user@example.com",
    "name": "John Doe"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### POST `/api/auth/register`

Register a new user.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

**Response:**
```json
{
  "user": {
    "id": "user-123",
    "email": "user@example.com",
    "name": "John Doe"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### POST `/api/auth/google`

Login/Register with Google OAuth.

**Request:**
```json
{
  "credential": "google-oauth-credential-token"
}
```

**Response:**
```json
{
  "user": {
    "id": "user-123",
    "email": "user@example.com",
    "name": "John Doe"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### POST `/api/auth/forgot-password`

Request password reset.

**Request:**
```json
{
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Password reset email sent"
}
```

---

### POST `/api/auth/reset-password`

Reset password with token.

**Request:**
```json
{
  "token": "reset-token",
  "new_password": "newpassword123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Password reset successful"
}
```

---

## Dashboard Endpoints

### GET `/api/users/{userId}/dashboard`

Get dashboard statistics and charts.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "stats": {
    "total_agents": 5,
    "active_campaigns": 3,
    "total_contacts": 1500,
    "calls_this_month": 450
  },
  "charts": {
    "call_volume": [...],
    "campaign_performance": [...],
    "agent_distribution": [...]
  }
}
```

---

## Agent Endpoints

### GET `/api/agents`

Get all agents for the authenticated user.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
[
  {
    "id": "agent-123",
    "name": "Sales Agent",
    "voice": "male",
    "system_prompt": "You are a helpful sales assistant...",
    "knowledge_bases": ["kb-1", "kb-2"],
    "type": "voice",
    "created_at": "2026-02-12T10:00:00Z"
  }
]
```

---

### POST `/api/agents`

Create a new agent.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "name": "Sales Agent",
  "voice": "male",
  "system_prompt": "You are a helpful sales assistant...",
  "knowledge_bases": ["kb-1", "kb-2"],
  "type": "voice"
}
```

**Response:**
```json
{
  "id": "agent-123",
  "name": "Sales Agent",
  "voice": "male",
  "system_prompt": "You are a helpful sales assistant...",
  "knowledge_bases": ["kb-1", "kb-2"],
  "type": "voice",
  "created_at": "2026-02-12T10:00:00Z"
}
```

---

### PUT `/api/agents/{agentId}`

Update an existing agent.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "name": "Updated Sales Agent",
  "voice": "female",
  "system_prompt": "Updated prompt...",
  "type": "inbound"
}
```

**Response:**
```json
{
  "id": "agent-123",
  "name": "Updated Sales Agent",
  "voice": "female",
  "system_prompt": "Updated prompt...",
  "type": "inbound",
  "updated_at": "2026-02-12T11:00:00Z"
}
```

---

### DELETE `/api/agents/{agentId}`

Delete an agent.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Agent deleted successfully"
}
```

---

## Campaign Endpoints

### GET `/api/users/{userId}/campaigns`

Get all campaigns.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
[
  {
    "id": "campaign-123",
    "name": "Q1 Sales Campaign",
    "description": "Outreach to potential customers",
    "agent_id": "agent-123",
    "contact_list_id": "list-456",
    "status": "active",
    "progress": 45,
    "created_at": "2026-02-01T10:00:00Z"
  }
]
```

---

### POST `/api/users/{userId}/campaigns`

Create a new campaign.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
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

**Response:**
```json
{
  "id": "campaign-123",
  "name": "Q1 Sales Campaign",
  "status": "pending",
  "created_at": "2026-02-12T10:00:00Z"
}
```

---

### PUT `/api/users/{userId}/campaigns/{campaignId}`

Update a campaign.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "name": "Updated Campaign Name",
  "status": "paused"
}
```

**Response:**
```json
{
  "id": "campaign-123",
  "name": "Updated Campaign Name",
  "status": "paused",
  "updated_at": "2026-02-12T11:00:00Z"
}
```

---

### DELETE `/api/users/{userId}/campaigns/{campaignId}`

Delete a campaign.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Campaign deleted successfully"
}
```

---

## Contact Endpoints

### GET `/api/users/{userId}/contact-lists`

Get all contact lists.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
[
  {
    "id": "list-123",
    "name": "Sales Prospects",
    "contact_count": 500,
    "created_at": "2026-02-01T10:00:00Z"
  }
]
```

---

### POST `/api/users/{userId}/contact-lists`

Create a new contact list.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "name": "Sales Prospects"
}
```

**Response:**
```json
{
  "id": "list-123",
  "name": "Sales Prospects",
  "contact_count": 0,
  "created_at": "2026-02-12T10:00:00Z"
}
```

---

### GET `/api/users/{userId}/contact-lists/{listId}/contacts`

Get contacts in a list (paginated).

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `page`: Page number (default: 1)
- `per_page`: Records per page (default: 10)

**Response:**
```json
{
  "contacts": [
    {
      "id": "contact-123",
      "name": "John Doe",
      "phone": "+1234567890",
      "email": "john@example.com",
      "metadata": {}
    }
  ],
  "page": 1,
  "per_page": 10,
  "total": 500
}
```

---

### POST `/api/users/{userId}/contact-lists/{listId}/contacts`

Add a contact to a list.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "name": "John Doe",
  "phone": "+1234567890",
  "email": "john@example.com",
  "metadata": {
    "company": "Acme Corp"
  }
}
```

**Response:**
```json
{
  "id": "contact-123",
  "name": "John Doe",
  "phone": "+1234567890",
  "email": "john@example.com",
  "created_at": "2026-02-12T10:00:00Z"
}
```

---

### POST `/api/users/{userId}/contact-lists/{listId}/import`

Import contacts from CSV file.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Request:**
```
FormData:
  file: <csv-file>
  mapping: {"name": "Name", "phone": "Phone Number", "email": "Email"}
```

**Response:**
```json
{
  "imported": 100,
  "errors": [],
  "message": "100 contacts imported successfully"
}
```

---

## Monitoring Endpoints

### GET `/api/users/{userId}/calls`

Get call logs (paginated).

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `page`: Page number (default: 1)
- `per_page`: Records per page (default: 10)

**Response:**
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

---

## Knowledge Base Endpoints

### GET `/api/users/{userId}/knowledge-bases`

Get all knowledge bases.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
[
  {
    "id": "kb-123",
    "name": "Product Documentation",
    "description": "All product manuals and guides",
    "file_count": 5,
    "created_at": "2026-02-01T10:00:00Z"
  }
]
```

---

### POST `/api/users/{userId}/knowledge-bases`

Create a new knowledge base with files.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Request:**
```
FormData:
  name: "Product Documentation"
  description: "All product manuals and guides"
  files: <file1>
  files: <file2>
```

**Response:**
```json
{
  "id": "kb-123",
  "name": "Product Documentation",
  "description": "All product manuals and guides",
  "file_count": 2,
  "created_at": "2026-02-12T10:00:00Z"
}
```

---

### DELETE `/api/users/{userId}/knowledge-bases/{kbId}`

Delete a knowledge base.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Knowledge base deleted successfully"
}
```

---

## Admin Endpoints

### POST `/api/admin/logs`

Get audit logs (admin only).

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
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

**Time Parameter Options:**
- `"all"`: All time
- `"30m"`: Last 30 minutes
- `"5h"`: Last 5 hours
- `"24h"`: Last 24 hours
- `"YYYY-MM-DD HH:MI:SS&YYYY-MM-DD HH:MI:SS"`: Custom range

**Response:**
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

---

## Integration Endpoints

### Google Calendar

#### GET `/api/users/{userId}/integrations/google-calendar/auth`

Get Google OAuth authorization URL.

**Response:**
```json
{
  "auth_url": "https://accounts.google.com/o/oauth2/v2/auth?..."
}
```

#### POST `/api/users/{userId}/integrations/google-calendar/callback`

Handle OAuth callback.

**Request:**
```json
{
  "code": "oauth-authorization-code"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Google Calendar connected successfully"
}
```

---

### Twilio

#### GET `/api/users/{userId}/twilio/phone-numbers`

Get owned phone numbers.

**Response:**
```json
[
  {
    "number": "+1234567890",
    "sid": "PN123...",
    "friendly_name": "Main Line"
  }
]
```

#### POST `/api/users/{userId}/twilio/phone-numbers/purchase`

Purchase a phone number.

**Request:**
```json
{
  "area_code": "415",
  "country": "US"
}
```

**Response:**
```json
{
  "number": "+14155551234",
  "sid": "PN123...",
  "message": "Phone number purchased successfully"
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "error": "Validation error",
  "details": "Invalid email format"
}
```

### 401 Unauthorized
```json
{
  "error": "Unauthorized",
  "details": "Token expired. Please login again."
}
```

### 404 Not Found
```json
{
  "error": "Not found",
  "details": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error",
  "details": "An unexpected error occurred"
}
```

---

## Rate Limiting

- **Rate Limit**: 100 requests per minute per user
- **Headers**:
  - `X-RateLimit-Limit`: Maximum requests allowed
  - `X-RateLimit-Remaining`: Requests remaining
  - `X-RateLimit-Reset`: Time when limit resets (Unix timestamp)

---

## Pagination

All list endpoints support pagination:

**Query Parameters:**
- `page`: Page number (default: 1)
- `per_page`: Records per page (default: 10, max: 100)

**Response Format:**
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

## WebSocket Endpoints

### Web Call WebSocket

**URL**: `ws://localhost:5001/ws/call/{sessionId}`

**Headers:**
```
Authorization: Bearer <token>
```

**Messages:**
```json
// Client -> Server (audio data)
{
  "type": "audio",
  "data": "<base64-encoded-audio>"
}

// Server -> Client (transcription)
{
  "type": "transcription",
  "text": "Hello, how can I help you?"
}

// Server -> Client (audio response)
{
  "type": "audio",
  "data": "<base64-encoded-audio>"
}
```

---

**Last Updated**: February 12, 2026
