---
run_settings:
  test_type: standard
---

Review this Angular/TypeScript PR that implements a real-time dashboard component. Focus on memory management, performance, change detection, and best practices.

PR: https://github.com/stoyco/frontend/pull/567

The diff includes:
- Dashboard component with data subscriptions
- Real-time data service with WebSocket
- RxJS observables and operators
- Change detection optimization
- Event handling and cleanup
- Performance-critical component logic

Look for: memory leaks (unsubscribed observables), change detection inefficiencies, RxJS operator misuse, component lifecycle issues, bundle size concerns, and performance problems.
