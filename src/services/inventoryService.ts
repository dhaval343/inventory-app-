import { fetchAuthSession, getCurrentUser } from 'aws-amplify/auth';
import { uploadData, getUrl } from 'aws-amplify/storage';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DeleteCommand,
  DynamoDBDocumentClient,
  PutCommand,
  QueryCommand,
  UpdateCommand,
  type QueryCommandInput,
} from '@aws-sdk/lib-dynamodb';
import { DEFAULT_CATEGORIES } from '../types/inventory';

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  description: string;
  imageUrl: string;
  userId: string;
  createdAt: string;
}

export interface CreateInventoryInput {
  name: string;
  category: string;
  description: string;
  photoFile: File | null;
}

export type UpdateInventoryInput = CreateInventoryInput;

export type InventoryPageKey = NonNullable<
  QueryCommandInput['ExclusiveStartKey']
>;

export interface InventoryPage {
  items: InventoryItem[];
  nextKey?: InventoryPageKey;
}

export const INVENTORY_PAGE_SIZE = 12;

function validateCategory(category: string): void {
  if (!DEFAULT_CATEGORIES.some((value) => value === category)) {
    throw new Error('Choose one of the five available inventory categories.');
  }
}

const region = import.meta.env.VITE_AWS_REGION;
const tableName = import.meta.env.VITE_DYNAMODB_TABLE_NAME;
const userIndexName =
  import.meta.env.VITE_DYNAMODB_USER_INDEX_NAME || 'userId-createdAt-index';
const bucketName = import.meta.env.VITE_S3_BUCKET_NAME;
const identityPoolId = import.meta.env.VITE_COGNITO_IDENTITY_POOL_ID;

if (!region) {
  throw new Error('VITE_AWS_REGION is not configured.');
}
if (!tableName) {
  throw new Error('VITE_DYNAMODB_TABLE_NAME is not configured.');
}
if (!bucketName) {
  throw new Error('VITE_S3_BUCKET_NAME is not configured.');
}
if (!identityPoolId) {
  throw new Error('VITE_COGNITO_IDENTITY_POOL_ID is not configured.');
}

function describeAwsError(operation: string, error: unknown): Error {
  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    const originalDetail =
      error.message || error.name
        ? ` Original error: ${error.name}: ${error.message}`
        : '';

    if (
      message.includes('network') ||
      message.includes('failed to fetch') ||
      message.includes('cors')
    ) {
      return new Error(
        `${operation} failed due to a network/CORS or AWS credentials issue. Check the Cognito Identity Pool auth role, S3 CORS/bucket policy, DynamoDB permissions, and browser Network tab.${originalDetail}`
      );
    }
    if (message.includes('credentials') || message.includes('not authorized')) {
      return new Error(
        `${operation} failed: AWS credentials or IAM permissions are missing. Check the Cognito Identity Pool and authenticated role.`
      );
    }
  }

  return new Error(
    `${operation} failed: ${error instanceof Error ? error.message : 'Unknown AWS error'}`
  );
}

async function getDocClient(): Promise<DynamoDBDocumentClient> {
  let session;
  try {
    session = await fetchAuthSession();
  } catch (error) {
    throw describeAwsError('Fetching AWS credentials', error);
  }

  if (!session.credentials) {
    throw new Error(
      'No temporary AWS credentials returned. Check VITE_COGNITO_IDENTITY_POOL_ID and Cognito Identity Pool setup.'
    );
  }

  const client = new DynamoDBClient({
    region,
    credentials: session.credentials,
  });

  return DynamoDBDocumentClient.from(client);
}

export async function createInventoryItem(input: CreateInventoryInput): Promise<InventoryItem> {
  validateCategory(input.category);
  const currentUser = await getCurrentUser();
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  let imageUrl = '';

  if (input.photoFile) {
    try {
      const safeName = input.photoFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const objectKey = `inventory/${currentUser.userId}/${id}-${safeName}`;

      await uploadData({
        path: objectKey,
        data: input.photoFile,
      }).result;

      const urlResult = await getUrl({
        path: objectKey,
      });

      imageUrl = urlResult.url.toString();
    } catch (error) {
      throw describeAwsError('S3 photo upload', error);
    }
  }

  const item: InventoryItem = {
    id,
    name: input.name.trim(),
    category: input.category.trim() || DEFAULT_CATEGORIES[0],
    description: input.description.trim(),
    imageUrl,
    userId: currentUser.userId,
    createdAt,
  };

  try {
    const docClient = await getDocClient();
    await docClient.send(
      new PutCommand({
        TableName: tableName,
        Item: item,
      })
    );
  } catch (error) {
    throw describeAwsError('DynamoDB item save', error);
  }

  return item;
}

export async function listInventoryItems(
  startKey?: InventoryPageKey
): Promise<InventoryPage> {
  try {
    const currentUser = await getCurrentUser();
    const docClient = await getDocClient();
    const response = await docClient.send(
      new QueryCommand({
        TableName: tableName,
        IndexName: userIndexName,
        Limit: INVENTORY_PAGE_SIZE,
        ExclusiveStartKey: startKey,
        KeyConditionExpression: '#userId = :userId',
        ExpressionAttributeNames: {
          '#userId': 'userId',
        },
        ExpressionAttributeValues: {
          ':userId': currentUser.userId,
        },
      })
    );

    const normalizedItems = ((response.Items ?? []) as InventoryItem[]).map((item) => ({
      ...item,
      category: DEFAULT_CATEGORIES.some((value) => value === item.category)
        ? item.category
        : 'Misc',
    }));
    return {
      items: normalizedItems.sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt)
      ),
      nextKey: response.LastEvaluatedKey,
    };
  } catch (error) {
    throw describeAwsError('DynamoDB inventory load', error);
  }
}

export async function deleteInventoryItem(id: string): Promise<void> {
  try {
    const currentUser = await getCurrentUser();
    const docClient = await getDocClient();
    await docClient.send(
      new DeleteCommand({
        TableName: tableName,
        Key: { id },
        ConditionExpression: '#userId = :userId',
        ExpressionAttributeNames: {
          '#userId': 'userId',
        },
        ExpressionAttributeValues: {
          ':userId': currentUser.userId,
        },
      })
    );
  } catch (error) {
    throw describeAwsError('DynamoDB item deletion', error);
  }
}

export async function updateInventoryItem(
  item: InventoryItem,
  input: UpdateInventoryInput
): Promise<InventoryItem> {
  validateCategory(input.category);
  const currentUser = await getCurrentUser();
  if (item.userId !== currentUser.userId) {
    throw new Error('You can only edit your own inventory items.');
  }
  let imageUrl = item.imageUrl;

  if (input.photoFile) {
    try {
      const safeName = input.photoFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const objectKey = `inventory/${currentUser.userId}/${item.id}-${Date.now()}-${safeName}`;

      await uploadData({
        path: objectKey,
        data: input.photoFile,
      }).result;

      const urlResult = await getUrl({ path: objectKey });
      imageUrl = urlResult.url.toString();
    } catch (error) {
      throw describeAwsError('S3 photo update', error);
    }
  }

  const updatedItem: InventoryItem = {
    ...item,
    name: input.name.trim(),
    category: input.category,
    description: input.description.trim(),
    imageUrl,
  };

  try {
    const docClient = await getDocClient();
    await docClient.send(
      new UpdateCommand({
        TableName: tableName,
        Key: { id: item.id },
        ConditionExpression: '#userId = :userId',
        UpdateExpression:
          'SET #itemName = :name, #category = :category, #description = :description, #imageUrl = :imageUrl',
        ExpressionAttributeNames: {
          '#userId': 'userId',
          '#itemName': 'name',
          '#category': 'category',
          '#description': 'description',
          '#imageUrl': 'imageUrl',
        },
        ExpressionAttributeValues: {
          ':userId': currentUser.userId,
          ':name': updatedItem.name,
          ':category': updatedItem.category,
          ':description': updatedItem.description,
          ':imageUrl': updatedItem.imageUrl,
        },
      })
    );
    return updatedItem;
  } catch (error) {
    throw describeAwsError('DynamoDB item update', error);
  }
}
