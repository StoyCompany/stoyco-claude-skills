---
run_settings:
  test_type: standard
---

Review this Python/FastAPI + Lambda PR that implements a data processing pipeline with AWS integration. Focus on security, performance, AWS best practices, and infrastructure.

PR: https://github.com/stoyco/data-pipeline/pull/789

The diff includes:
- Lambda function handler with FastAPI
- DynamoDB query implementation
- S3 file processing
- Terraform infrastructure code
- Async/await patterns with database queries
- Error handling and logging
- Dependency management

Look for: security vulns (secrets, SQL-like injection), performance issues (N+1 queries, inefficient loops), AWS anti-patterns, infrastructure concerns, missing monitoring, and optimization opportunities.
