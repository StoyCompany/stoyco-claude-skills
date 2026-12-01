import { Injectable } from '@angular/core';
import { Observable, Subject, WebSocketSubject, interval, timer, of, throwError } from 'rxjs';
import {
  catchError,
  retry,
  tap,
  shareReplay,
  multicast,
  refCount,
  bufferCount,
  withLatestFrom,
  mergeMap,
} from 'rxjs/operators';

interface DashboardMetrics {
  userId: string;
  timestamp: number;
  memoryUsage: number;
  cpuLoad: number;
  activeConnections: number;
  requestsPerSecond: number;
}

@Injectable({
  providedIn: 'root',
})
export class RealtimeDataService {
  // ISSUE 1: WebSocket subject not properly managed
  private webSocketSubject: WebSocketSubject<any>;
  private metricsSubject = new Subject<DashboardMetrics>();

  // ISSUE 2: Multiple subjects without clear ownership
  private connectionStatus$ = new Subject<boolean>();
  private aggregatedStats$ = new Subject<any>();

  // ISSUE 3: Shared observables without cleanup limits
  private cachedMetrics$: Observable<DashboardMetrics>;
  private cachedStats$: Observable<any>;

  // ISSUE 4: Static references that persist across service instances
  private static connectionAttempts = 0;
  private static lastConnectionTime = 0;

  constructor() {
    this.initializeWebSocket();
    this.setupMetricsStream();
  }

  private initializeWebSocket(): void {
    // ISSUE 5: WebSocket URL hardcoded, no SSL validation strategy
    const wsUrl = 'ws://localhost:8080/metrics';

    try {
      this.webSocketSubject = webSocket({
        url: wsUrl,
        // ISSUE 6: No reconnection strategy configuration
        // ISSUE 7: No heartbeat/ping-pong configuration
      });

      // ISSUE 8: Error handling not properly implemented
      this.webSocketSubject.subscribe(
        (data: any) => {
          // ISSUE 9: No data validation
          this.metricsSubject.next(data);
        },
        (error) => {
          console.error('WebSocket error:', error);
          // ISSUE 10: No automatic reconnection
          // Connection is lost permanently
        },
      );
    } catch (e) {
      console.error('Failed to initialize WebSocket:', e);
    }
  }

  private setupMetricsStream(): void {
    // ISSUE 11: Multiple subjects merged without backpressure handling
    // ISSUE 12: shareReplay with high buffer size causes memory growth
    this.cachedMetrics$ = this.metricsSubject.pipe(
      tap((m) => {
        // ISSUE 13: Synchronous side effects in observable pipeline
        this.persistMetricsToLocalStorage(m);
      }),
      bufferCount(100),
      // ISSUE 14: High buffer size without cleanup
      shareReplay(1000),
    );

    // ISSUE 15: Potential for subscription leaks
    this.aggregatedStats$ = interval(10000).pipe(
      // ISSUE 16: No error handling for failed aggregations
      mergeMap(() => this.aggregateMetrics()),
      // ISSUE 17: Missing backpressure configuration
      shareReplay(500),
    );
  }

  public getMetricsStream(): Observable<DashboardMetrics> {
    // ISSUE 18: Returns cached observable without documenting subscription lifecycle
    // Consumers don't know they need to unsubscribe
    return this.cachedMetrics$.pipe(
      // ISSUE 19: Implicit operator usage without explanation
      multicast(() => new Subject()),
      refCount(),
      // ISSUE 20: No completion signal for cleanup
    );
  }

  public getConnectionStatus(): Observable<boolean> {
    // ISSUE 21: Subject exposed directly without proper error handling
    return this.connectionStatus$;
  }

  public getAggregatedStats(): Observable<any> {
    // ISSUE 22: Returns hot observable without backpressure
    return this.aggregatedStats$;
  }

  private aggregateMetrics(): Observable<any> {
    // ISSUE 23: Heavy computation on main thread
    // This should be in a Web Worker
    const aggregation = {
      timestamp: new Date().getTime(),
      avgMemory: 0,
      avgCpu: 0,
      avgConnections: 0,
      avgRps: 0,
      // ISSUE 24: Expensive nested loops
      correlations: this.calculateCorrelations(),
      // ISSUE 25: Synchronous I/O operation
      dbQuery: this.queryMetricsDatabase(),
    };

    return of(aggregation).pipe(
      catchError((e) => {
        // ISSUE 26: Error swallowed, stream continues indefinitely
        console.error('Aggregation failed:', e);
        return of({});
      }),
    );
  }

  private calculateCorrelations(): Map<string, number> {
    // ISSUE 27: N^2 complexity without optimization
    const correlations = new Map();
    const data = Array(1000).fill(0).map(() => Math.random() * 100);

    for (let i = 0; i < data.length; i++) {
      for (let j = i + 1; j < data.length; j++) {
        // Calculate correlation between data[i] and data[j]
        correlations.set(`${i}-${j}`, Math.random());
      }
    }

    return correlations;
  }

  private queryMetricsDatabase(): Promise<any> {
    // ISSUE 28: Synchronous-looking async operation not properly handled
    // Should use async/await or rxjs from/toPromise pattern
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ success: true });
      }, 100);
    });
  }

  private persistMetricsToLocalStorage(metrics: DashboardMetrics): void {
    // ISSUE 29: Synchronous operation in hot observable pipeline
    // This blocks the event loop on every emission
    try {
      // ISSUE 30: No quota management for localStorage
      localStorage.setItem(
        `metrics-${metrics.timestamp}`,
        JSON.stringify(metrics),
      );
    } catch (e) {
      // localStorage full error not handled properly
      console.error('localStorage error:', e);
    }
  }

  // ISSUE 31: Public method that creates unmanaged subscriptions
  public startBackgroundSync(): void {
    // ISSUE 32: Creates interval that never completes
    interval(5000).subscribe(() => {
      this.syncMetricsWithServer();
    });
  }

  private syncMetricsWithServer(): Promise<void> {
    // ISSUE 33: Fire-and-forget promise without error handling
    return fetch('/api/metrics/sync', {
      method: 'POST',
      body: JSON.stringify({ data: this.metricsSubject }),
    }).then((r) => r.json());
    // No error handling, no retry logic
  }

  // ISSUE 34: No unsubscribe method for cleanup
  public disconnect(): void {
    // Incomplete cleanup - multiple subjects not completed
    if (this.webSocketSubject) {
      // ISSUE 35: WebSocket not properly closed
      this.webSocketSubject.complete();
    }
  }

  // ISSUE 36: Resource leak - creates new observable each time
  public getMetricsWithFilter(predicate: (m: DashboardMetrics) => boolean): Observable<DashboardMetrics> {
    return new Observable((subscriber) => {
      // ISSUE 37: Creates new subscription to entire cached stream
      const subscription = this.metricsSubject.subscribe((m) => {
        if (predicate(m)) {
          subscriber.next(m);
        }
      });

      return () => {
        // ISSUE 38: Manual unsubscribe required from consumer
        subscription.unsubscribe();
      };
    });
  }

  // ISSUE 39: Infinite recursion via timer
  private retryConnection(): void {
    timer(1000).subscribe(() => {
      console.log('Retrying connection...');
      // ISSUE 40: Creates new timer subscription recursively
      // This creates exponential growth of subscriptions
      this.retryConnection();
    });
  }

  // ISSUE 41: Race condition - multiple subscriptions to WebSocket
  public forceReconnect(): Observable<boolean> {
    this.disconnect();
    this.initializeWebSocket();
    // ISSUE 42: No synchronization between disconnect and reconnect
    return this.connectionStatus$.pipe(
      // Missing takeUntil or timeout
    );
  }
}

// ISSUE 43: Helper function with side effects
function webSocket(config: any): WebSocketSubject<any> {
  // ISSUE 44: Simplified mock - in real code this would create actual WebSocket
  return new WebSocketSubject(config.url);
}
