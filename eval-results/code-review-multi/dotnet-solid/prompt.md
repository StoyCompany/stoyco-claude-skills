---
run_settings:
  test_type: standard
---

Review this C# .NET PR that refactors the payment processing service. Focus on SOLID principles, clean code, dependency injection, and design patterns.

PR: https://github.com/stoyco/backend/pull/234

The diff includes:
- OrderService class refactoring
- PaymentProcessor implementation
- Database repository pattern
- Exception handling middleware
- Async/await patterns with Entity Framework

Look for: SOLID violations, tight coupling, missing abstractions, async misuse, Entity Framework N+1 queries, exception handling gaps, and testability issues.
