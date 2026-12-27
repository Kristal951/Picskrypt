# Picskrypt API Documentation

## Overview

The Picskrypt API provides endpoints for authentication,
user onboarding, picture management, and user interactions.

The API is implemented using Next.js Route Handlers.

## Base URL

### Development

`http://localhost:3000/api`

## API Categories

- Authentication
- Onboarding
- Pictures
- Likes
- Saves

## Authentication

Picskrypt uses JWT-based session authentication
with a session cookie.

The default cookie name is `picskrypt_session`.

## Endpoints

### Authentication

| Endpoint            |
| ------------------- |
| /auth/avatar        |
| /auth/google        |
| /auth/google/nonce  |
| /auth/logout        |
| /auth/magic/request |
| /auth/magic/verify  |
| /auth/me            |
| /auth/username      |

### Onboarding

| Endpoint    |
| ----------- |
| /onboarding |

### Pictures

| Endpoint            |
| ------------------- |
| /pictures           |
| /pictures/create    |
| /pictures/[id]      |
| /pictures/[id]/like |
| /pictures/[id]/save |
