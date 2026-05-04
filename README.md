# News Reader

A full-stack news reader application built with Next.js, AWS Amplify, and DynamoDB. Features role-based authentication (readers/authors), news submission and retrieval, with a scalable architecture designed for future PostgreSQL migration.

## Features

- **Role-Based Authentication**: Separate login flows for readers and authors using AWS Cognito
- **News Submission**: Authors can submit news articles with title and description
- **News Feed**: Readers can view all published news articles
- **Secure API**: Lambda-based REST API with DynamoDB backend
- **Responsive UI**: Built with React 19 and Tailwind CSS
- **Header Navigation**: Persistent navigation with user info and logout

## Tech Stack

- **Frontend**: Next.js 16, React 19, Tailwind CSS
- **Authentication**: AWS Cognito + AWS Amplify
- **Backend**: AWS Lambda (Node.js)
- **Database**: DynamoDB (current), PostgreSQL (planned upgrade)
- **API**: Lambda REST API with API Gateway

## Project Structure

```
news-reader/
├── src/
│   ├── app/                    # Next.js app directory
│   │   ├── layout.js          # Root layout with header
│   │   ├── page.js            # Home page
│   │   ├── login/             # Authentication pages
│   │   ├── author/submit/     # Author news submission
│   │   └── reader/            # Reader news feed
│   ├── components/
│   │   ├── Header.js          # Navigation header with auth
│   │   └── AmplifyProvider.js # Amplify configuration
│   └── lib/
│       ├── amplify-config.js  # Amplify setup
│       └── news-service.js    # API service layer
├── lambdas/                    # AWS Lambda functions
│   ├── submit-news/           # POST /news/submit
│   └── get-news/              # GET /news
├── public/                     # Static assets
├── package.json
├── next.config.mjs
└── .env.local                  # Environment variables (not committed)
```

## System Design: Fan-Out Strategy

### Current Architecture (DynamoDB)

The news reader system implements a **fan-out strategy** for efficient news distribution:

```
┌─────────────┐
│   Author    │
└──────┬──────┘
       │ Submit News
       ▼
┌─────────────────┐
│  Lambda /submit │ ─┐
└─────────────────┘  │
                     ▼
            ┌──────────────────┐
            │  DynamoDB Table  │
            │   (news-table)   │
            └──────────────────┘
                     ▲
       ┌─────────────┘
       │
       │ Query News
┌──────┴──────┐
│   Readers   │
└─────────────┘
```

**Current Implementation Details:**
- **Write Path**: Authors submit news → Lambda validates → Stores in DynamoDB (single write)
- **Read Path**: Readers query news → Lambda retrieves from DynamoDB → Returns to reader
- **Data Structure**:
  - PK (Partition Key): `id` (UUID)
  - SK (Sort Key): `createdAt` (timestamp)
  - Attributes: `title`, `description`, `authorId`, `authorEmail`, `updatedAt`

**Characteristics:**
- ✅ Simple implementation
- ✅ Low latency for small datasets
- ✅ Cost-effective for read/write patterns
- ⚠️ Limited scalability for millions of readers
- ⚠️ Fan-out happens at read time (readers query all news)

### Future Architecture (PostgreSQL)

**Planned upgrade to PostgreSQL with optimized fan-out:**

```
┌─────────────┐
│   Author    │
└──────┬──────┘
       │ Submit News
       ▼
┌─────────────────┐
│  Lambda /submit │ ─┐
└─────────────────┘  │
                     ▼
            ┌──────────────────┐
            │   PostgreSQL     │
            │  - News Table    │
            │  - Reader Feeds  │
            │  - Follows Table │
            └──────────────────┘
                     ▲
                     │
                     ├─ Fan-out at write time
                     │  (push updates to followers)
                     │
       ┌─────────────┴──────────────┐
       │                            │
┌──────┴──────┐           ┌────────┴─────┐
│   Reader 1  │           │   Reader 2   │
└─────────────┘           └──────────────┘
```

**Future Implementation Strategy:**
- **Push Model**: Author submits → Fan-out to all followers' feed tables
- **Tables**:
  - `news` - Master news articles
  - `user_feeds` - Materialized feed per user
  - `follows` - User relationships
  - `user_roles` - User role management
- **Benefits**:
  - ✅ O(1) read latency (pre-computed feeds)
  - ✅ Scales to millions of users
  - ✅ Better for social graph features
  - ✅ Cache-friendly read paths

**Trade-offs:**
- Higher write complexity (fan-out computation)
- Larger storage footprint (materialized views)
- Eventual consistency considerations

## Environment Variables

Create a `.env.local` file with:

```env
NEXT_PUBLIC_COGNITO_USER_POOL_ID=your_user_pool_id
NEXT_PUBLIC_COGNITO_USER_POOL_CLIENT_ID=your_client_id
NEXT_PUBLIC_NEWS_API_URL=https://your-api-gateway-url
```

**Never commit `.env.local`** — credentials are excluded by `.gitignore`

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- AWS Account (for Cognito, Lambda, DynamoDB, API Gateway)
- AWS CLI configured locally

### Installation

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your AWS credentials

# Development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## API Endpoints

### Submit News (POST)
```
POST /news/submit
Content-Type: application/json

{
  "title": "Breaking News",
  "description": "Article description",
  "authorId": "user-123",
  "authorEmail": "author@example.com"
}

Response: 201 Created
{
  "message": "News submitted successfully",
  "newsId": "uuid",
  "createdAt": "2026-05-03T..."
}
```

### Get All News (GET)
```
GET /news

Response: 200 OK
{
  "news": [
    {
      "id": "uuid",
      "title": "News Title",
      "description": "Description",
      "authorId": "user-123",
      "authorEmail": "author@example.com",
      "createdAt": "2026-05-03T..."
    }
  ]
}
```

## Authentication Flow

1. **Register**: User selects role (reader/author) → Creates account → Cognito stores custom `role` attribute
2. **Login**: User enters credentials → System verifies role matches registration → Issues token
3. **Header**: Authenticated users see personalized header with logout option

## Development

### Creating News Submission Lambda
See [lambdas/submit-news/README.md](lambdas/submit-news/README.md)

### Creating News Retrieval Lambda
See [lambdas/get-news/README.md](lambdas/get-news/README.md)

## Future Enhancements

- [ ] PostgreSQL migration
- [ ] Follower/Following system
- [ ] Like/Comment functionality
- [ ] Full-text search
- [ ] Feed personalization
- [ ] Image uploads
- [ ] Real-time notifications (WebSockets)

## Contributing

1. Create a feature branch
2. Make your changes
3. Test locally with `npm run dev`
4. Build and verify with `npm run build`
5. Submit a PR

## License

MIT
