---
name: code-review-multi
description: |
  Comprehensive PR code review for GitHub and AWS CodeCommit with multi-language support: .NET, Node.js, Python, Angular, Flutter. Analyzes clean code, SOLID principles, security (OWASP), scalability, AWS best practices, performance, testing, logging, and infrastructure patterns. Detects bugs, edge cases, memory leaks, N+1 queries, race conditions. Provides severity-based recommendations with automatic PR comments.
  
  Use this skill whenever reviewing pull requests in .NET, Node.js, Python, Angular, or Flutter. Trigger on: "review PR", "code review", "check this PR", "review this pull request", PR links, mentions of GitHub/CodeCommit, even if not explicitly asking for review—use it to give comprehensive feedback on code quality, security, and architecture.
---

# Code Review Multi-Language

Comprehensive, severity-based PR review for .NET, Node.js, Python, Angular, and Flutter with focus on clean code, SOLID principles, security, scalability, AWS best practices, and performance.

## Quick Start

```bash
/code-review-multi <PR_URL_or_NUMBER>
/code-review-multi <PR_URL_or_NUMBER> --quick      # Fast analysis (Haiku only)
/code-review-multi <PR_URL_or_NUMBER> --deep       # Full analysis (Haiku + Sonnet)
/code-review-multi <PR_URL_or_NUMBER> --post       # Create PR comments automatically
```

## How It Works

### Phase 1: Quick Analysis (Haiku) 🚀
- **30 seconds**: Initial scan of PR diff
- Detects obvious issues: security vulns, syntax errors, bad practices
- Returns preliminary severity assessment
- Decides if deep analysis needed

### Phase 2: Deep Analysis (Sonnet) 🔍
- Triggered if quick analysis finds issues OR user requests `--deep`
- Full code review across all dimensions:
  - Architecture & design patterns
  - Performance implications
  - Testing coverage gaps
  - Infrastructure patterns (if AWS/Terraform detected)
  - Dependency health
- Generates detailed recommendations

### Phase 3: Post Comments 📝
- If `--post` flag: automatically creates PR comments
- Groups by file and severity
- Links to documentation/best practices
- Marks as "Reviewable" vs "Blocking"

## Severity Levels

| Level | Icon | Action | Examples |
|-------|------|--------|----------|
| 🔴 Critical | RED | Must fix before merge | SQL injection, hardcoded secrets, unhandled exceptions |
| 🟠 High | ORANGE | Fix before merge | Race conditions, memory leaks, missing validation |
| 🟡 Medium | YELLOW | Should fix | Code smell, violates SOLID, suboptimal pattern |
| 🟢 Low | GREEN | Nice to have | Minor style, documentation improvement |

## Language-Specific Checks

### .NET / C#
- ✅ SOLID principles (SRP, OCP, LSP, ISP, DIP)
- ✅ Async/await misuse
- ✅ Null reference exceptions
- ✅ Dependency injection patterns
- ✅ Entity Framework query optimization
- ✅ Exception handling best practices

### Node.js / Express / TypeScript
- ✅ Callback hell / promise chains
- ✅ Unhandled promise rejections
- ✅ SQL injection / NoSQL injection
- ✅ Authentication/authorization flaws
- ✅ Middleware ordering issues
- ✅ Memory leak patterns

### Python / Django / FastAPI
- ✅ Security: SQL injection, CSRF, auth bypass
- ✅ Async context (asyncio, Celery)
- ✅ Database N+1 queries
- ✅ Type hints coverage
- ✅ Error handling and logging
- ✅ Performance: list comprehensions, generators

### Angular / TypeScript
- ✅ Memory leaks: unsubscribe patterns
- ✅ Change detection strategy
- ✅ RxJS operator misuse
- ✅ Component lifecycle hooks
- ✅ AOT compilation issues
- ✅ Bundle size implications

### Flutter / Dart
- ✅ Widget rebuild inefficiencies
- ✅ Async/await with BuildContext
- ✅ Stream lifecycle management
- ✅ Performance profiling concerns
- ✅ Platform-specific issues
- ✅ State management patterns

## AWS Integration

Automatically detects and reviews:
- **Lambda functions**: Cold starts, payload limits, timeout issues
- **Terraform/CDK**: Infrastructure-as-code best practices
- **API Gateway**: Authentication, rate limiting, CORS
- **RDS/DynamoDB**: Query optimization, connection pooling
- **S3**: Bucket policies, encryption, access patterns
- **IAM**: Principle of least privilege, role policies

Recommends: alternatives (Lambda vs EC2), cost optimization, security hardening.

## Security Focus (OWASP)

Deep checks for:
1. **Injection** (SQL, NoSQL, OS command)
2. **Authentication/Authorization** bypass
3. **Sensitive Data Exposure** (secrets, PII)
4. **XML External Entities (XXE)**
5. **Broken Access Control**
6. **Security Misconfiguration**
7. **XSS / CSRF**
8. **Insecure Deserialization**
9. **Using Components with Known Vulnerabilities**
10. **Insufficient Logging/Monitoring**

## Output Format

### Summary Report
```markdown
# PR Review: [title]

## 🔴 Critical Issues (must fix)
- [Issue 1]
- [Issue 2]

## 🟠 High Priority (should fix)
- [Issue 1]

## 🟡 Medium Priority (nice to have)
- [Issue 1]

## 📊 Summary
- Files changed: X
- Languages: [List]
- Test coverage: Y%
- AWS components: [List or "None"]

## ✅ What's Good
- [Positive 1]
- [Positive 2]
```

### Line-by-Line Comments
When `--post` is used, creates inline PR comments:
```
📝 Line 42: Hardcoded API key detected
Severity: 🔴 Critical
Recommendation: Use environment variables or AWS Secrets Manager
Link: https://...owasp/secrets
```

## Examples

### Example 1: Review a GitHub PR
```bash
/code-review-multi https://github.com/owner/repo/pull/123
```

### Example 2: Quick security scan only
```bash
/code-review-multi gh:owner/repo:456 --quick
```

### Example 3: Deep review + auto-post comments
```bash
/code-review-multi gh:stoyco/backend:789 --deep --post
```

## Flags

- `--quick`: Fast analysis only (Haiku, 30s)
- `--deep`: Force full analysis (Haiku + Sonnet, 2-3min)
- `--post`: Automatically create PR comments
- `--security-only`: Focus only on OWASP vulnerabilities
- `--aws-only`: Focus only on AWS best practices
- `--no-comments`: Review but don't create PR comments

## Supported Platforms

- ✅ GitHub (via `gh` CLI)
- ✅ AWS CodeCommit (via `git` or `aws codecommit`)
- ✅ GitHub Enterprise
- ✅ CodeCommit in any AWS region

## Notes

- Large diffs (>500 lines) default to `--quick` + selective deep-dive
- Requires `gh` CLI (GitHub) or AWS credentials (CodeCommit)
- Comments are created with `review_state: "COMMENT"` (non-blocking)
- Change `review_state` to `"APPROVE"` or `"REQUEST_CHANGES"` manually if needed
- Integrates with `.gitignore` to skip binary/vendor files
