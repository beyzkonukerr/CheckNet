# CheckNet API Documentation

## Overview

CheckNet API provides endpoints for reporting internet outages, retrieving statistics, and managing user data.

**Base URL**: `https://api.checknet.app/v1`

**API Version**: v1

## Authentication

Most endpoints require authentication using a Bearer token.

```
Authorization: Bearer <token>
```

## Rate Limiting

- **Free tier**: 100 requests/hour
- **Premium tier**: 1000 requests/hour

Rate limit headers are included in responses:
- `X-RateLimit-Limit`: Maximum requests allowed
- `X-RateLimit-Remaining`: Remaining requests
- `X-RateLimit-Reset`: Unix timestamp when limit resets

## Endpoints

### Reports

#### Create Outage Report

`POST /reports`

Creates a new internet outage report.

**Request Body**:
```json
{
  "isp": "Türk Telekom",
  "province": "Ankara",
  "district": "Çankaya",
  "serviceType": "wifi",
  "description": "Optional description"
}
```

**Response**: `201 Created`
```json
{
  "id": 123,
  "status": "pending",
  "createdAt": "2024-01-01T00:00:00Z"
}
```

#### Get Reports

`GET /reports`

Retrieves outage reports with optional filters.

**Query Parameters**:
- `province` (string): Filter by province
- `isp` (string): Filter by ISP
- `startDate` (ISO date): Start date filter
- `endDate` (ISO date): End date filter
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 20)

**Response**: `200 OK`
```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100
  }
}
```

### Statistics

#### Get Statistics

`GET /statistics`

Retrieves aggregated outage statistics.

**Response**: `200 OK`
```json
{
  "total": 1000,
  "last24Hours": 50,
  "last7Days": 200,
  "byProvince": {...},
  "byISP": {...}
}
```

### Authentication

#### Register

`POST /auth/register`

Creates a new user account.

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "securepassword",
  "username": "username"
}
```

#### Login

`POST /auth/login`

Authenticates user and returns token.

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "securepassword"
}
```

**Response**: `200 OK`
```json
{
  "token": "jwt_token_here",
  "user": {
    "id": "1",
    "email": "user@example.com",
    "username": "username"
  }
}
```

## Error Responses

All errors follow this format:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable error message",
    "details": {}
  }
}
```

### Error Codes

- `400`: Bad Request
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not Found
- `429`: Too Many Requests
- `500`: Internal Server Error

## Examples

### cURL

```bash
# Create report
curl -X POST https://api.checknet.app/v1/reports \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "isp": "Türk Telekom",
    "province": "Ankara",
    "district": "Çankaya"
  }'
```

### JavaScript

```javascript
const response = await fetch('https://api.checknet.app/v1/reports', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    isp: 'Türk Telekom',
    province: 'Ankara',
    district: 'Çankaya',
  }),
});

const data = await response.json();
```

## Changelog

- **v1.0.0** (2024-01-01): Initial API release

---

**Note**: This API documentation is for the planned backend. Currently, the application uses local IndexedDB storage.

