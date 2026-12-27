# Picskrypt Database Documentation

## Overview

Picskrypt uses MongoDB as its primary database and Prisma ORM for database access and schema management.

All models use MongoDB ObjectId identifiers.

## Database Models

### User

Stores registered user information and onboarding progress.

| Field | Type | Description |
|---|---|---|
| id | String | Unique ObjectId |
| email | String | Unique email address |
| name | String? | User's name |
| username | String? | Unique username |
| avatar | String? | Profile image URL |
| onboarded | Boolean? | Onboarding completion status |
| onboardingStep | Int? | Current onboarding step |
| googleId | String? | Google account identifier |
| createdAt | DateTime | Account creation date |

### Photo

Stores uploaded photos and their associated metadata.

| Field | Type | Description |
|---|---|---|
| id | String | Unique ObjectId |
| imageUrl | String | Image URL |
| publicId | String? | Cloudinary public identifier |
| title | String | Photo title |
| story | String? | Photo description |
| location | String? | Photo location |
| tags | String[] | Associated tags |
| userId | String | Photo owner's identifier |
| height | Int | Image height |
| width | Int | Image width |
| blurDataURL | String? | Image placeholder |
| likeCount | Int? | Cached like count |
| createdAt | DateTime | Creation date |
| updatedAt | DateTime | Last modification date |

### MagicLinkToken

Stores hashed authentication tokens used for passwordless login.

| Field | Type | Description |
|---|---|---|
| id | String | Unique ObjectId |
| userId | String | Associated user |
| tokenHash | String | Hashed authentication token |
| expiresAt | DateTime | Token expiration date |
| usedAt | DateTime? | Token consumption date |
| createdAt | DateTime | Token creation date |

### Like

Stores user interactions with photos.

| Field | Type | Description |
|---|---|---|
| id | String | Unique ObjectId |
| userId | String | User who liked the photo |
| photoId | String | Liked photo |
| createdAt | DateTime | Interaction date |

A unique constraint on userId and photoId prevents duplicate likes.

### Save

Stores photos saved by users.

| Field | Type | Description |
|---|---|---|
| id | String | Unique ObjectId |
| userId | String | User who saved the photo |
| photoId | String | Saved photo |
| createdAt | DateTime | Save date |

A unique constraint on userId and photoId prevents duplicate saves.

## Model Relationships

- User → Photo: One-to-many
- User → MagicLinkToken: One-to-many
- User → Like: One-to-many
- User → Save: One-to-many
- Photo → Like: One-to-many
- Photo → Save: One-to-many

## Database Indexes

### User
- Unique email
- Unique username
- Google ID index

### Photo
- Creation date
- User ID and creation date

### MagicLinkToken
- User ID
- Expiration date

### Like
- Unique user ID and photo ID
- Photo ID

### Save
- Unique user ID and photo ID
- User ID and creation date

## Database Commands

Generate Prisma Client:

```bash
npx prisma generate
```

Synchronize the schema:

```bash
npx prisma db push
```

Open Prisma Studio:

```bash
npx prisma studio
```
