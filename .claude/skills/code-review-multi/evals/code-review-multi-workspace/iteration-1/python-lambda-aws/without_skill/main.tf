# AWS Lambda Data Processing Pipeline Infrastructure
# TERRAFORM CODE WITH ISSUES

terraform {
  required_version = ">= 1.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

# Variables
variable "aws_region" {
  default = "us-east-1"
}

variable "environment" {
  default = "production"
  # WARNING: Hardcoded production default
}

variable "lambda_timeout" {
  default = 30
  # PERFORMANCE: 30 seconds may be insufficient for data processing
}

variable "lambda_memory" {
  default = 512
  # PERFORMANCE: 512MB may be limiting for large file processing
}

# SECURITY: No VPC configuration, Lambda is in default VPC
# COST: No auto-scaling or reserved concurrency configured

# DynamoDB Table
resource "aws_dynamodb_table" "users" {
  name           = "${var.environment}-users"
  billing_mode   = "PAY_PER_REQUEST"  # COST: On-demand billing, no cost controls
  hash_key       = "user_id"

  attribute {
    name = "user_id"
    type = "S"
  }

  # PERFORMANCE: No GSI for common queries
  # MISSING: No TTL configuration
  # SECURITY: Encryption not explicitly enabled (relies on default)

  tags = {
    Environment = var.environment
  }
}

# S3 Bucket
resource "aws_s3_bucket" "data_bucket" {
  bucket = "data-processing-${data.aws_caller_identity.current.account_id}"
  # SECURITY: No bucket policies, public access block config missing
  # COST: No lifecycle policies for archival
  # MONITORING: No logging configured

  tags = {
    Environment = var.environment
  }
}

# SECURITY: Missing bucket encryption configuration
resource "aws_s3_bucket_versioning" "data_bucket_versioning" {
  bucket = aws_s3_bucket.data_bucket.id
  versioning_configuration {
    status = "Suspended"  # SECURITY: Versioning disabled, no audit trail
  }
}

# MISSING: Public access block configuration
# MISSING: Server-side encryption configuration
# MISSING: Logging configuration

# IAM Role for Lambda
resource "aws_iam_role" "lambda_role" {
  name = "${var.environment}-lambda-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "lambda.amazonaws.com"
        }
      }
    ]
  })
}

# SECURITY: Overly permissive IAM policy
resource "aws_iam_role_policy" "lambda_policy" {
  name = "${var.environment}-lambda-policy"
  role = aws_iam_role.lambda_role.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect   = "Allow"
        Action   = "dynamodb:*"  # SECURITY: Wildcard action
        Resource = "*"           # SECURITY: Wildcard resource
      },
      {
        Effect   = "Allow"
        Action   = "s3:*"        # SECURITY: Wildcard action
        Resource = "*"           # SECURITY: Wildcard resource
      },
      {
        Effect = "Allow"
        Action = [
          "logs:CreateLogGroup",
          "logs:CreateLogStream",
          "logs:PutLogEvents"
        ]
        Resource = "arn:aws:logs:*:*:*"  # SECURITY: Broad log resource
      }
    ]
  })
}

# Lambda Function
resource "aws_lambda_function" "data_processor" {
  filename         = "lambda_function.zip"
  function_name    = "${var.environment}-data-processor"
  role            = aws_iam_role.lambda_role.arn
  handler         = "lambda_handler.handler"
  runtime         = "python3.11"
  timeout         = var.lambda_timeout
  memory_size     = var.lambda_memory

  # PERFORMANCE: No layers for shared dependencies
  # MONITORING: No environment variables for logging level
  # COST: No reserved concurrency, no provisioned concurrency

  environment {
    variables = {
      DYNAMODB_TABLE = aws_dynamodb_table.users.name
      S3_BUCKET      = aws_s3_bucket.data_bucket.id
      BATCH_SIZE     = "100"
      # MISSING: LOG_LEVEL, ENVIRONMENT variables
    }
  }

  # PERFORMANCE: No ephemeral storage configuration
  # MONITORING: No X-Ray tracing enabled
}

# MISSING: Lambda version and alias configuration
# MISSING: Lambda reserved concurrency (cost and performance control)
# MISSING: Lambda provisioned concurrency (for cold start optimization)

# API Gateway (if applicable)
resource "aws_apigatewayv2_api" "data_api" {
  name          = "${var.environment}-data-api"
  protocol_type = "HTTP"
  # SECURITY: No authentication/authorization configured
  # MONITORING: No logging configured
}

resource "aws_apigatewayv2_integration" "lambda_integration" {
  api_id             = aws_apigatewayv2_api.data_api.id
  integration_type   = "AWS_PROXY"
  integration_method = "POST"
  payload_format_version = "2.0"
  target             = aws_lambda_function.data_processor.arn
}

resource "aws_apigatewayv2_route" "lambda_route" {
  api_id    = aws_apigatewayv2_api.data_api.id
  route_key = "POST /{proxy+}"
  target    = "integrations/${aws_apigatewayv2_integration.lambda_integration.id}"
}

resource "aws_apigatewayv2_stage" "lambda_stage" {
  api_id      = aws_apigatewayv2_api.data_api.id
  name        = var.environment
  auto_deploy = true
  # SECURITY: Auto-deploy without approval
  # MONITORING: No logging, no metrics enabled
}

# MISSING: CloudWatch alarms
# MISSING: API Gateway logging
# MISSING: Request/response validation
# MISSING: Rate limiting/throttling

# Lambda permission for API Gateway
resource "aws_lambda_permission" "api_gateway" {
  statement_id  = "AllowAPIGatewayInvoke"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.data_processor.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.data_api.execution_arn}/*/*"
}

# Data source for current AWS account
data "aws_caller_identity" "current" {}

# Outputs
output "lambda_function_arn" {
  value = aws_lambda_function.data_processor.arn
}

output "api_endpoint" {
  value = aws_apigatewayv2_stage.lambda_stage.invoke_url
}

output "dynamodb_table_name" {
  value = aws_dynamodb_table.users.name
}
