---
run_settings:
  test_type: standard
---

Review this Node.js/Express PR that implements user authentication. Focus on security issues, error handling, and best practices.

PR: https://github.com/stoyco/api/pull/456

The diff includes:
- New user authentication endpoint
- Database password hashing
- JWT token generation
- API key validation middleware
- Rate limiting implementation

Look for: security vulnerabilities (injection, hardcoded secrets, auth bypass), error handling gaps, missing validation, performance issues, and suggest improvements.
