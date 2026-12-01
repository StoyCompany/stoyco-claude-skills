import json
import logging
import os
from typing import Dict, Any, List
import asyncio
from datetime import datetime

from fastapi import FastAPI, HTTPException
from mangum import Mangum
import boto3
import aioboto3
from botocore.exceptions import ClientError

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI()

# AWS clients (global - reused across Lambda invocations)
dynamodb_resource = boto3.resource('dynamodb')
s3_client = boto3.client('s3')
session = aioboto3.Session()

# Configuration from environment
DYNAMODB_TABLE = os.getenv('DYNAMODB_TABLE', 'users')
S3_BUCKET = os.getenv('S3_BUCKET', 'data-bucket')
BATCH_SIZE = int(os.getenv('BATCH_SIZE', '100'))


class DataProcessor:
    """Handles data processing operations with DynamoDB and S3."""

    def __init__(self):
        self.table = dynamodb_resource.Table(DYNAMODB_TABLE)
        self.s3_bucket = S3_BUCKET

    async def get_user_data(self, user_id: str) -> Dict[str, Any]:
        """Fetch user data from DynamoDB."""
        try:
            response = self.table.get_item(Key={'user_id': user_id})
            if 'Item' not in response:
                raise HTTPException(status_code=404, detail="User not found")
            return response['Item']
        except ClientError as e:
            logger.error(f"DynamoDB error: {str(e)}")
            raise HTTPException(status_code=500, detail="Database error")

    async def process_batch(self, user_ids: List[str]) -> List[Dict[str, Any]]:
        """Process multiple users - PERFORMANCE ISSUE: N+1 queries."""
        results = []
        for user_id in user_ids:
            # This causes N+1 queries - one for each user
            user_data = await self.get_user_data(user_id)
            results.append(user_data)
        return results

    async def upload_file_to_s3(self, file_key: str, data: bytes) -> str:
        """Upload file to S3."""
        try:
            s3_client.put_object(
                Bucket=self.s3_bucket,
                Key=file_key,
                Body=data,
                ContentType='application/octet-stream'
                # SECURITY: No encryption specified, using default
                # PERFORMANCE: Could use multipart upload for large files
            )
            return f"s3://{self.s3_bucket}/{file_key}"
        except ClientError as e:
            logger.error(f"S3 upload error: {str(e)}")
            raise HTTPException(status_code=500, detail="Upload failed")

    async def process_s3_file(self, bucket: str, key: str) -> Dict[str, Any]:
        """Read and process file from S3."""
        try:
            async with session.client('s3') as s3:
                response = await s3.get_object(Bucket=bucket, Key=key)
                data = await response['Body'].read()

            # Process data (simulated)
            lines = data.decode('utf-8').split('\n')
            processed_lines = [line.upper() for line in lines]  # Inefficient for large files

            return {
                'original_lines': len(lines),
                'processed': '\n'.join(processed_lines)
            }
        except ClientError as e:
            logger.error(f"S3 read error: {str(e)}")
            raise HTTPException(status_code=500, detail="Read failed")


# Initialize processor
processor = DataProcessor()


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}


@app.get("/user/{user_id}")
async def get_user(user_id: str):
    """Fetch single user."""
    # SECURITY: No input validation on user_id
    # Could be vulnerable to DynamoDB injection
    return await processor.get_user_data(user_id)


@app.post("/users/batch")
async def batch_process(payload: Dict[str, Any]):
    """Process multiple users."""
    # SECURITY: No request size limit validation
    # PERFORMANCE: N+1 queries issue in process_batch
    user_ids = payload.get('user_ids', [])

    if len(user_ids) > BATCH_SIZE:
        raise HTTPException(status_code=400, detail=f"Batch size exceeds {BATCH_SIZE}")

    results = await processor.process_batch(user_ids)
    return {"users": results, "count": len(results)}


@app.post("/upload")
async def upload_data(payload: Dict[str, Any]):
    """Upload processed data to S3."""
    # SECURITY: Accepts arbitrary file key without validation
    # Could lead to path traversal or overwrite issues
    file_key = payload.get('file_key')
    data = payload.get('data', '').encode('utf-8')

    if not file_key:
        raise HTTPException(status_code=400, detail="file_key required")

    file_url = await processor.upload_file_to_s3(file_key, data)
    return {"url": file_url}


@app.post("/process-s3-file")
async def process_s3_file(payload: Dict[str, Any]):
    """Process file from S3."""
    bucket = payload.get('bucket', S3_BUCKET)
    key = payload.get('key')

    # SECURITY: No validation of bucket/key (could access unintended resources)
    # PERFORMANCE: Entire file loaded into memory

    if not key:
        raise HTTPException(status_code=400, detail="key required")

    result = await processor.process_s3_file(bucket, key)
    return result


@app.post("/query-users")
async def query_users(payload: Dict[str, Any]):
    """Query users by attribute."""
    attribute = payload.get('attribute')
    value = payload.get('value')

    # SECURITY: Vulnerable to DynamoDB query injection
    # No input sanitization
    response = self.table.scan(
        FilterExpression=f"{attribute} = :val",
        ExpressionAttributeValues={':val': value}
    )
    return {"users": response.get('Items', [])}


# Lambda handler with Mangum adapter
# ISSUE: Cold start time could be significant with large dependencies
handler = Mangum(app)


# Custom error handling
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """Global exception handler."""
    logger.error(f"Unhandled exception: {str(exc)}")
    # SECURITY: Error details exposed to clients
    return {
        "error": str(exc),
        "timestamp": datetime.utcnow().isoformat()
    }
