import {
  Component,
  OnInit,
  ChangeDetectionStrategy,
  OnDestroy,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { Observable, Subject, interval } from 'rxjs';
import {
  takeUntil,
  map,
  filter,
  switchMap,
  shareReplay,
  debounceTime,
  startWith,
} from 'rxjs/operators';
import { RealtimeDataService } from './realtime-data.service';

interface DashboardMetrics {
  userId: string;
  timestamp: number;
  memoryUsage: number;
  cpuLoad: number;
  activeConnections: number;
  requestsPerSecond: number;
}

interface TimeSeriesData {
  label: string;
  values: number[];
  timestamps: number[];
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent implements OnInit, OnDestroy {
  @ViewChild('chartContainer') chartContainer: ElementRef;

  // Observable streams
  metrics$: Observable<DashboardMetrics>;
  filteredMetrics$: Observable<DashboardMetrics>;
  aggregatedStats$: Observable<TimeSeriesData>;
  connectionStatus$: Observable<boolean>;

  // Component state
  private destroy$ = new Subject<void>();
  private refreshInterval = 5000;
  private metricsBuffer: DashboardMetrics[] = [];
  private isDestroyed = false;

  constructor(private dataService: RealtimeDataService) {
    // Initialize metrics stream with potential issues
    this.metrics$ = this.dataService.getMetricsStream().pipe(
      // ISSUE 1: shareReplay without cleanup - can cause memory leaks
      shareReplay(100),
    );

    // ISSUE 2: No unsubscribe on this subscription chain
    this.filteredMetrics$ = this.metrics$.pipe(
      filter((m) => m.memoryUsage > 50),
      map((m) => ({
        ...m,
        timestamp: new Date().getTime(),
      })),
      debounceTime(500),
      // Missing: takeUntil(this.destroy$)
    );

    // ISSUE 3: switchMap can cause memory leaks if previous observables aren't cleaned
    this.aggregatedStats$ = interval(this.refreshInterval).pipe(
      switchMap(() => this.dataService.getAggregatedStats()),
      map((stats) => this.transformStats(stats)),
      // Missing takeUntil cleanup
    );

    // ISSUE 4: Subscription without unsubscribe
    this.connectionStatus$ = this.dataService.getConnectionStatus();
  }

  ngOnInit(): void {
    // ISSUE 5: Multiple subscriptions without proper cleanup
    // Subscription 1
    this.metrics$.subscribe((metrics) => {
      this.metricsBuffer.push(metrics);
      // Memory leak: buffer grows indefinitely
      if (this.metricsBuffer.length > 10000) {
        console.warn('Metrics buffer overflow');
      }
    });

    // Subscription 2
    this.filteredMetrics$.subscribe((metrics) => {
      this.updateChart(metrics);
    });

    // Subscription 3
    this.aggregatedStats$.subscribe((stats) => {
      this.renderTimeSeriesChart(stats);
    });

    // ISSUE 6: Event listeners not cleaned up
    window.addEventListener('resize', this.onWindowResize.bind(this));
    document.addEventListener('visibilitychange', this.onVisibilityChange.bind(this));

    // ISSUE 7: Interval subscription without cleanup
    interval(1000)
      .pipe(
        map(() => this.getTimestamp()),
        // Missing: takeUntil(this.destroy$)
      )
      .subscribe((timestamp) => {
        this.updateTimestamp(timestamp);
      });

    // ISSUE 8: Potential race condition - multiple subscriptions to same source
    this.dataService.getMetricsStream().subscribe((m) => {
      this.logMetrics(m);
    });

    // Initialize real-time updates (ISSUE 9: No cleanup strategy)
    this.startRealTimeUpdates();
  }

  // ISSUE 10: OnDestroy not properly implemented
  ngOnDestroy(): void {
    this.isDestroyed = true;
    this.destroy$.next();
    // Missing: this.destroy$.complete();
    // Missing: proper cleanup of event listeners
  }

  private startRealTimeUpdates(): void {
    // ISSUE 11: Creates WebSocket without proper error handling
    // and doesn't unsubscribe on component destroy
    this.dataService.getMetricsStream().subscribe(
      (metrics) => {
        if (!this.isDestroyed) {
          this.processMetrics(metrics);
        }
      },
      (error) => {
        console.error('Metrics stream error:', error);
        // No reconnection strategy
      },
      () => {
        console.log('Metrics stream completed');
      },
    );
  }

  private updateChart(metrics: DashboardMetrics): void {
    // ISSUE 12: DOM manipulation without debouncing
    // This gets called very frequently without throttling
    if (this.chartContainer) {
      // Expensive DOM operations
      this.chartContainer.nativeElement.innerHTML = `
        <div>Memory: ${metrics.memoryUsage}%</div>
        <div>CPU: ${metrics.cpuLoad}%</div>
        <div>Connections: ${metrics.activeConnections}</div>
      `;
    }
  }

  private renderTimeSeriesChart(data: TimeSeriesData): void {
    // ISSUE 13: Synchronous heavy computation in component
    // This should be in a worker or service
    const processedData = this.processChartData(data);
    // Render expensive chart library (e.g., D3, Chart.js)
    this.drawChart(processedData);
  }

  private processChartData(data: TimeSeriesData): any {
    // ISSUE 14: Heavy computation without async processing
    const result = {
      ...data,
      calculated: data.values.map((v, i) => ({
        value: v,
        timestamp: data.timestamps[i],
        // Additional complex calculations
        average: data.values.reduce((a, b) => a + b) / data.values.length,
        variance:
          data.values.reduce(
            (a, b) => a + Math.pow(b - data.values.length / data.values.length, 2),
          ) / data.values.length,
      })),
    };
    return result;
  }

  private drawChart(data: any): void {
    // Simulate expensive rendering
    console.log('Drawing chart with', data);
  }

  private processMetrics(metrics: DashboardMetrics): void {
    // ISSUE 15: Accumulating data without cleanup
    this.metricsBuffer.push(metrics);
  }

  private onWindowResize(): void {
    // This handler is never removed
    console.log('Window resized');
    // Expensive re-render
  }

  private onVisibilityChange(): void {
    // This handler is never removed
    if (document.hidden) {
      // Should pause updates
    } else {
      // Should resume updates
    }
  }

  private updateTimestamp(timestamp: number): void {
    // Update UI with current time
  }

  private logMetrics(metrics: DashboardMetrics): void {
    // This is logged but not cleaned up properly
    console.log('Metrics:', metrics);
  }

  private getTimestamp(): number {
    return new Date().getTime();
  }

  private transformStats(stats: any): TimeSeriesData {
    return {
      label: 'Aggregated Stats',
      values: stats.values || [],
      timestamps: stats.timestamps || [],
    };
  }

  // ISSUE 16: Public method that creates unmanaged subscriptions
  public refreshData(): void {
    this.dataService.getMetricsStream().subscribe((m) => {
      console.log('Refreshed metrics:', m);
    });
  }

  // ISSUE 17: Memory leak pattern - closure captures 'this'
  public setUpPeriodicCheck(): void {
    setTimeout(() => {
      this.checkSystemHealth();
      this.setUpPeriodicCheck(); // Infinite recursion via setTimeout
    }, 5000);
  }

  private checkSystemHealth(): void {
    // Health check logic
  }
}
