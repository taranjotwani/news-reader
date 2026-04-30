import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { PutCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';

const dynamoDb = new DynamoDBClient({ region: process.env.AWS_REGION || 'us-east-1' });
const TABLE_NAME = process.env.DYNAMODB_TABLE_NAME || 'news-table';

/**
 * Lambda handler to submit news to DynamoDB
 * API Gateway integration: POST /news/submit
 */
export const handler = async (event) => {
  console.log('Received event:', JSON.stringify(event));

  try {
    // Handle both API Gateway (event.body) and direct invocations
    let body;
    if (event.body !== undefined) {
      // API Gateway invocation
      body = typeof event.body === 'string' ? JSON.parse(event.body) : event.body;
    } else {
      // Direct invocation - event is the body itself
      body = typeof event === 'string' ? JSON.parse(event) : event;
    }

    // Validate required fields
    const { title, description, authorId, authorEmail } = body;
    if (!title || !description || !authorId || !authorEmail) {
      return {
        statusCode: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify({
          message: 'Missing required fields: title, description, authorId, authorEmail',
        }),
      };
    }

    // Validate field lengths
    if (title.length > 200) {
      return {
        statusCode: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify({
          message: 'Title must be 200 characters or less',
        }),
      };
    }

    if (description.length > 5000) {
      return {
        statusCode: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify({
          message: 'Description must be 5000 characters or less',
        }),
      };
    }

    // Create news item
    const newsId = uuidv4();
    const now = new Date().toISOString();

    const newsItem = {
      id: newsId,
      createdAt: now,
      title: title.trim(),
      description: description.trim(),
      authorId,
      authorEmail,
      updatedAt: now,
    };

    // Store in DynamoDB
    const params = {
      TableName: TABLE_NAME,
      Item: newsItem,
    };

    await dynamoDb.send(new PutCommand(params));

    console.log('News submitted successfully:', newsId);

    return {
      statusCode: 201,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({
        message: 'News submitted successfully',
        id: newsId,
        newsId: newsId,
        createdAt: now,
      }),
    };
  } catch (error) {
    console.error('Error submitting news:', error);

    return {
      statusCode: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({
        message: 'Failed to submit news',
        error: error.message,
      }),
    };
  }
};
