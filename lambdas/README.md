# News Reader Lambda Functions

This directory contains the AWS Lambda functions for the News Reader backend.

## Functions

### 1. Submit News Lambda (`submit-news/`)

**Purpose:** Handles news submission and storage to DynamoDB

**API Endpoint:** `POST /news/submit`

**Request Body:**
```json
{
  "title": "string (max 200 chars)",
  "description": "string (max 5000 chars)",
  "authorId": "string (Cognito user ID)",
  "authorEmail": "string (user email)"
}
```

**Response:**
```json
{
  "message": "News submitted successfully",
  "id": "uuid",
  "newsId": "uuid",
  "createdAt": "ISO-8601-timestamp"
}
```

**Status Codes:**
- `201` - News submitted successfully
- `400` - Validation error (missing fields or invalid length)
- `500` - Server error

### 2. Get News Lambda (`get-news/`)

**Purpose:** Retrieves news from DynamoDB

**API Endpoints:**
- `GET /news` - Get all news with pagination
- `GET /news/{newsId}` - Get specific news by ID

**Query Parameters (for GET /news):**
- `limit` - Number of items to return (default: 50, max: 100)
- `lastEvaluatedKey` - Base64-encoded pagination token

**Response (GET /news):**
```json
{
  "items": [
    {
      "id": "uuid",
      "createdAt": "ISO-8601-timestamp",
      "title": "string",
      "description": "string",
      "authorId": "string",
      "authorEmail": "string",
      "updatedAt": "ISO-8601-timestamp"
    }
  ],
  "count": 10,
  "scannedCount": 10,
  "nextToken": "base64-encoded-token"
}
```

**Status Codes:**
- `200` - Success
- `404` - News not found (for specific ID)
- `500` - Server error

## Setup Instructions

### Prerequisites
- AWS Account
- AWS CLI configured
- Node.js 18+ (for local testing)
- AWS SAM CLI (optional, for local testing and deployment)

### 1. Create DynamoDB Table

```bash
aws dynamodb create-table \
  --table-name news-table \
  --attribute-definitions \
    AttributeName=id,AttributeType=S \
    AttributeName=createdAt,AttributeType=S \
  --key-schema \
    AttributeName=id,KeyType=HASH \
    AttributeName=createdAt,KeyType=RANGE \
  --billing-mode PAY_PER_REQUEST \
  --region us-east-1
```

### 2. Create Lambda Functions

#### Submit News Lambda:

```bash
cd lambdas/submit-news
npm install
zip -r ../submit-news.zip .

aws lambda create-function \
  --function-name submit-news \
  --runtime nodejs18.x \
  --role arn:aws:iam::YOUR_ACCOUNT_ID:role/lambda-dynamodb-role \
  --handler index.handler \
  --zip-file fileb://../submit-news.zip \
  --environment Variables="{DYNAMODB_TABLE_NAME=news-table,AWS_REGION=us-east-1}" \
  --region us-east-1
```

#### Get News Lambda:

```bash
cd lambdas/get-news
npm install
zip -r ../get-news.zip .

aws lambda create-function \
  --function-name get-news \
  --runtime nodejs18.x \
  --role arn:aws:iam::YOUR_ACCOUNT_ID:role/lambda-dynamodb-role \
  --handler index.handler \
  --zip-file fileb://../get-news.zip \
  --environment Variables="{DYNAMODB_TABLE_NAME=news-table,AWS_REGION=us-east-1}" \
  --region us-east-1
```

### 3. Create IAM Role

Create a role with DynamoDB permissions:

```bash
aws iam create-role \
  --role-name lambda-dynamodb-role \
  --assume-role-policy-document '{
    "Version": "2012-10-17",
    "Statement": [
      {
        "Effect": "Allow",
        "Principal": {
          "Service": "lambda.amazonaws.com"
        },
        "Action": "sts:AssumeRole"
      }
    ]
  }'

aws iam put-role-policy \
  --role-name lambda-dynamodb-role \
  --policy-name dynamodb-policy \
  --policy-document '{
    "Version": "2012-10-17",
    "Statement": [
      {
        "Effect": "Allow",
        "Action": [
          "dynamodb:PutItem",
          "dynamodb:Scan",
          "dynamodb:Query",
          "dynamodb:GetItem"
        ],
        "Resource": "arn:aws:dynamodb:us-east-1:YOUR_ACCOUNT_ID:table/news-table"
      }
    ]
  }'
```

### 4. Create API Gateway

```bash
# Create API
aws apigateway create-rest-api \
  --name news-api \
  --description "News Reader API"

# Create resources and methods (POST /news/submit, GET /news)
# Set up integrations with Lambda functions
```

### 5. Update Frontend Environment Variables

Add to `.env.local`:
```
NEXT_PUBLIC_NEWS_API_URL=https://your-api-gateway-id.execute-api.us-east-1.amazonaws.com/prod
```

## Local Testing with SAM

### Install SAM CLI
```bash
# macOS
brew tap aws/tap
brew install aws-sam-cli

# Other platforms: https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/serverless-sam-cli-install.html
```

### Create template.yaml for SAM

```yaml
AWSTemplateFormatVersion: '2010-09-09'
Transform: AWS::Serverless-2013-05-28

Globals:
  Function:
    Timeout: 30
    Runtime: nodejs18.x

Resources:
  NewsTable:
    Type: AWS::DynamoDB::Table
    Properties:
      TableName: news-table
      AttributeDefinitions:
        - AttributeName: id
          AttributeType: S
        - AttributeName: createdAt
          AttributeType: S
      KeySchema:
        - AttributeName: id
          KeyType: HASH
        - AttributeName: createdAt
          KeyType: RANGE
      BillingMode: PAY_PER_REQUEST

  SubmitNewsFunction:
    Type: AWS::Serverless::Function
    Properties:
      CodeUri: lambdas/submit-news
      Handler: index.handler
      Policies:
        - DynamoDBCrudPolicy:
            TableName: !Ref NewsTable
      Environment:
        Variables:
          DYNAMODB_TABLE_NAME: !Ref NewsTable

  GetNewsFunction:
    Type: AWS::Serverless::Function
    Properties:
      CodeUri: lambdas/get-news
      Handler: index.handler
      Policies:
        - DynamoDBCrudPolicy:
            TableName: !Ref NewsTable
      Environment:
        Variables:
          DYNAMODB_TABLE_NAME: !Ref NewsTable

  NewsApi:
    Type: AWS::Serverless::Api
    Properties:
      StageName: prod
      Cors: "'*'"

Outputs:
  NewsApiUrl:
    Value: !Sub 'https://${NewsApi}.execute-api.${AWS::Region}.amazonaws.com/prod'
    Export:
      Name: NewsApiUrl
```

### Run Locally

```bash
sam build
sam local start-api
```

The API will be available at `http://localhost:3000`

## Deployment

### Deploy with SAM

```bash
sam deploy --guided
```

### Deploy with AWS CLI

```bash
# Build and zip
cd lambdas/submit-news && npm install && zip -r ../submit-news.zip . && cd ..
cd lambdas/get-news && npm install && zip -r ../get-news.zip . && cd ..

# Update functions
aws lambda update-function-code \
  --function-name submit-news \
  --zip-file fileb://lambdas/submit-news.zip

aws lambda update-function-code \
  --function-name get-news \
  --zip-file fileb://lambdas/get-news.zip
```

## Environment Variables

### Required
- `DYNAMODB_TABLE_NAME` - Name of the DynamoDB table (default: `news-table`)
- `AWS_REGION` - AWS region (default: `us-east-1`)

## Error Handling

Both Lambda functions return appropriate HTTP status codes and error messages:

- `400` - Bad Request (validation errors)
- `404` - Not Found (news item doesn't exist)
- `500` - Internal Server Error

## CORS Configuration

Both Lambda functions return CORS headers allowing all origins:
```
Access-Control-Allow-Origin: *
```

Configure stricter CORS in API Gateway for production.

## Performance Considerations

- The `Scan` operation in get-news can be expensive for large tables. Consider adding DynamoDB indexes for author-based queries.
- Pagination is supported via `lastEvaluatedKey` query parameter.
- Default limit is 50 items, maximum is 100 items per request.

## Cost Optimization

- Using `PAY_PER_REQUEST` billing for DynamoDB (suitable for variable workloads)
- For predictable traffic, consider `PROVISIONED` billing mode
- Lambda has 30-second timeout (adjustable)

## Monitoring

Monitor with CloudWatch:

```bash
# View logs
aws logs tail /aws/lambda/submit-news --follow
aws logs tail /aws/lambda/get-news --follow

# View metrics
aws cloudwatch get-metric-statistics \
  --namespace AWS/Lambda \
  --metric-name Invocations \
  --dimensions Name=FunctionName,Value=submit-news \
  --start-time 2024-01-01T00:00:00Z \
  --end-time 2024-01-02T00:00:00Z \
  --period 3600 \
  --statistics Sum
```
