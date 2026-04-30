import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { ScanCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';

const dynamoDb = new DynamoDBClient({ region: process.env.AWS_REGION || 'us-east-1' });
const TABLE_NAME = process.env.DYNAMODB_TABLE_NAME || 'news-table';

/**
 * Lambda handler to retrieve all news from DynamoDB
 * API Gateway integration: GET /news
 * Optional: GET /news/{newsId} for specific news
 */
export const handler = async (event) => {
  console.log('Received event:', JSON.stringify(event));

  try {
    // Check if specific news ID is requested
    const newsId = event.pathParameters?.newsId;

    if (newsId) {
      // Get specific news by ID
      return await getNewsByIdHandler(newsId);
    } else {
      // Get all news
      return await getAllNewsHandler(event);
    }
  } catch (error) {
    console.error('Error retrieving news:', error);

    return {
      statusCode: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({
        message: 'Failed to retrieve news',
        error: error.message,
      }),
    };
  }
};

/**
 * Get all news items from DynamoDB
 */
async function getAllNewsHandler(event) {
  try {
    // Get pagination limit from query parameters (default 50)
    const limit = event.queryStringParameters?.limit
      ? parseInt(event.queryStringParameters.limit)
      : 50;

    const params = {
      TableName: TABLE_NAME,
      Limit: Math.min(limit, 100), // Max 100 items per request
    };

    // Add pagination token if provided
    if (event.queryStringParameters?.lastEvaluatedKey) {
      params.ExclusiveStartKey = JSON.parse(
        Buffer.from(event.queryStringParameters.lastEvaluatedKey, 'base64').toString()
      );
    }

    const result = await dynamoDb.send(new ScanCommand(params));

    // Sort by createdAt in descending order (most recent first)
    const items = (result.Items || []).sort((a, b) => {
      const dateA = new Date(a.createdAt);
      const dateB = new Date(b.createdAt);
      return dateB - dateA;
    });

    // Prepare pagination token if there are more items
    let nextToken = null;
    if (result.LastEvaluatedKey) {
      nextToken = Buffer.from(JSON.stringify(result.LastEvaluatedKey)).toString('base64');
    }

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({
        items,
        news: items, // Include both for compatibility
        count: items.length,
        scannedCount: result.ScannedCount,
        nextToken: nextToken,
      }),
    };
  } catch (error) {
    console.error('Error scanning news:', error);
    throw error;
  }
}

/**
 * Get specific news by ID
 */
async function getNewsByIdHandler(newsId) {
  try {
    const params = {
      TableName: TABLE_NAME,
      KeyConditionExpression: 'id = :id',
      ExpressionAttributeValues: {
        ':id': newsId,
      },
    };

    const result = await dynamoDb.send(new QueryCommand(params));

    if (!result.Items || result.Items.length === 0) {
      return {
        statusCode: 404,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify({
          message: 'News not found',
        }),
      };
    }

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify(result.Items[0]),
    };
  } catch (error) {
    console.error('Error querying news by ID:', error);
    throw error;
  }
}
