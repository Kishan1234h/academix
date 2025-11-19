# Klinkit Partner Shop - Backend API

## Overview
Backend API for Klinkit Partner Shop with authentication and business registration functionality.

## Tech Stack
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT Authentication
- bcryptjs for password hashing

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:
```bash
cp .env.example .env
```

Edit `.env` file with your configuration:
- `MONGODB_URI`: Your MongoDB connection string
- `JWT_SECRET`: Secret key for JWT tokens
- `PORT`: Server port (default: 5000)

3. Start the server:
```bash
# Development mode with nodemon
npm run dev

# Production mode
npm start
```

## API Endpoints

### Authentication Routes (`/api/auth`)

#### Sign Up
- **POST** `/api/auth/signup`
- **Body**: 
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "+1234567890"
}
```

#### Sign In
- **POST** `/api/auth/signin`
- **Body**:
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get Current User
- **GET** `/api/auth/me`
- **Headers**: `Authorization: Bearer <token>`

### Business Routes (`/api/business`)

#### Register Business
- **POST** `/api/business/register`
- **Headers**: `Authorization: Bearer <token>`
- **Body**:
```json
{
  "businessName": "My Shop",
  "businessType": "retail",
  "registrationNumber": "REG123456",
  "address": {
    "street": "123 Main St",
    "city": "Mumbai",
    "state": "Maharashtra",
    "zipCode": "400001",
    "country": "India"
  },
  "contactInfo": {
    "email": "business@example.com",
    "phone": "+1234567890",
    "website": "https://myshop.com"
  },
  "bankDetails": {
    "accountName": "My Shop",
    "accountNumber": "1234567890",
    "bankName": "HDFC Bank",
    "ifscCode": "HDFC0001234"
  }
}
```

#### Get My Business
- **GET** `/api/business/my-business`
- **Headers**: `Authorization: Bearer <token>`

#### Update Business
- **PUT** `/api/business/update`
- **Headers**: `Authorization: Bearer <token>`

#### Get All Businesses (Admin)
- **GET** `/api/business/all`
- **Headers**: `Authorization: Bearer <token>`
- **Role**: Admin only

#### Update Business Status (Admin)
- **PUT** `/api/business/:id/status`
- **Headers**: `Authorization: Bearer <token>`
- **Role**: Admin only
- **Body**:
```json
{
  "status": "approved"
}
```

## Response Format

### Success Response
```json
{
  "success": true,
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "errors": [ ... ]
}
```

## Security Features
- Password hashing with bcrypt
- JWT token authentication
- Input validation with express-validator
- CORS protection
- Protected routes with middleware

## Database Models

### User Model
- name, email, password, phone
- role (partner/admin)
- isVerified status

### Business Model
- businessName, businessType, registrationNumber
- address (street, city, state, zipCode, country)
- contactInfo (email, phone, website)
- bankDetails (accountName, accountNumber, bankName, ifscCode)
- documents (gstCertificate, panCard, tradeLicense)
- status (pending/approved/rejected)
