---
name: aws-costs
description: |
  Analyze AWS costs and spending patterns using Cost Explorer. Displays cost breakdowns by service, region, and linked account; detects anomalies and idle resources; provides optimization recommendations. 
  
  Use this skill whenever the user wants to review AWS expenses, check spending trends, find cost optimization opportunities, identify unused resources, or analyze budgets and forecasts. Works with any AWS account the user has access to. Operates in read-only mode — no resource modifications.
  
  Trigger on: "aws costs", "cost explorer", "spending", "my AWS bill", "how much am I spending", "cost analysis", "unused resources", "idle instances", "cost anomalies", "budget", "cost forecast", "cost breakdown".
---

# AWS Cost Explorer Analysis

Analyze spending across AWS accounts in read-only mode using Cost Explorer data and resource discovery.

## Usage

```
/aws-costs [--account ACCOUNT_ID] [--profile PROFILE_NAME] [--days N] [--deep]
```

### Parameters

- `--account ACCOUNT_ID`: Specify AWS account ID (e.g., `123456789012`). If omitted, uses default account.
- `--profile PROFILE_NAME`: Specify AWS CLI profile (e.g., `production`, `staging`). If omitted, uses `default`.
- `--days N`: Analyze last N days (default: 30). Range: 1–365.
- `--deep`: Enable detailed analysis (anomaly detection, idle resource scanning, RI/savings plan recommendations). Slower but more insights.

### Examples

```
Analyze the default account for the last 30 days:
/aws-costs

Analyze a specific production account:
/aws-costs --account 123456789012 --profile production

Deep analysis of last 90 days:
/aws-costs --days 90 --deep

Analyze a named profile:
/aws-costs --profile staging
```

## Output Format

### Concise Summary (default)

A table showing:
- **Top services by cost** (by absolute spend and % of total)
- **Cost by region** (top 5)
- **Daily cost trend** (min, max, avg over period)
- **Budget status** (if budgets exist)
- **Key findings** (anomalies or idle resources detected)

Example:
```
╔════════════════════════════════════════════════════════════╗
║ AWS Cost Analysis — Account 123456789012 (last 30 days)   ║
╚════════════════════════════════════════════════════════════╝

TOP SERVICES BY COST
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
EC2              $1,245.32  (42%)
RDS              $672.18   (23%)
S3               $401.05   (14%)
Lambda           $234.67   (8%)
Other            $246.78   (13%)
─────────────────────────────────────────────────────────────
TOTAL            $2,800.00  (100%)

COST BY REGION
us-east-1       $1,680.00  (60%)
eu-west-1       $840.00    (30%)
ap-southeast-1  $280.00    (10%)

DAILY TREND
Avg: $93.33/day  |  Min: $78.50 (Nov 5)  |  Max: $125.80 (Nov 18)

KEY FINDINGS
⚠ Anomaly: High spike on Nov 18 — EC2 costs +45% vs baseline
📌 Idle resource: 2 stopped EC2 instances in us-east-1 (no charges)
📌 Unused volume: 1 unattached EBS volume (potential orphan)
```

### Deep Analysis (with --deep flag)

Extends concise output with:
- **Anomaly details** — which services spiked, when, and by how much
- **Idle resources** — stopped instances, unattached volumes, unused IP addresses
- **Reserved Instances & Savings Plans** — utilization rate, potential savings
- **Cost optimization** — rightsizing recommendations, unused storage, untagged resources
- **Forecast** — projected monthly spend and budget trajectory

## How It Works

1. **Fetch costs** via AWS Cost Explorer API filtered by account, period, and service/region.
2. **Calculate trends** — min/max/avg daily cost, service breakdown, regional distribution.
3. **Detect anomalies** (with `--deep`) — compare recent days to baseline, flag outliers.
4. **Scan resources** (with `--deep`) — EC2 instances, EBS volumes, RDS snapshots, etc. for idle/unused state.
5. **Retrieve budgets** — show budget limits and current progress.
6. **Forecast** — extrapolate current run rate to month-end.

## Read-Only Guarantees

This skill NEVER:
- Modifies AWS resources
- Creates, updates, or deletes budgets, alarms, or alerts
- Changes AWS account settings or permissions
- Makes API calls beyond read operations

All queries use `--query` and `--max-items` to minimize data transfer and token usage.

## Troubleshooting

| Issue | Resolution |
|-------|-----------|
| `UnauthorizedOperation` | Check AWS credentials: `aws sts get-caller-identity --profile <name>` |
| `InvalidAccountId` | Verify account ID format: `aws organizations list-accounts --profile <name>` |
| `AccessDenied` on Cost Explorer | Ensure IAM user has `ce:GetCostAndUsage`, `ec2:Describe*`, `rds:Describe*` permissions. |
| No data returned | Cost Explorer data has 24-hour lag. Try `--days 32` to include yesterday's partial data. |

## Related

- AWS Cost Optimization: https://aws.amazon.com/aws-cost-management/cost-optimization/
- Cost Explorer User Guide: https://docs.aws.amazon.com/awsaccountbilling/latest/userguide/ce-what-is.html
