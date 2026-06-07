export interface FeatureItem {
  id: number;
  title: string;
  description: string;
  status: string;
  metric: string;
}

export interface KpiItem {
  label: string;
  value: string;
  trend: string;
  tone: string;
}

export interface OperationRecord {
  key: string;
  name: string;
  owner: string;
  status: string;
  metric: string;
  priority: string;
}

export interface BlacklistItem {
  id: number;
  user_id: number;
  user_name: string;
  reason: string;
  violation_count: number;
  blacklisted_at: string;
  expires_at: string;
  days_remaining: number | null;
}

export interface BlacklistStats {
  active_count: number;
  total_count: number;
  active_list: BlacklistItem[];
}

export interface SystemStats {
  total_users: number;
  total_reservations: number;
  completed_reservations: number;
  pending_reservations: number;
  violation_count: number;
  fulfillment_rate: number;
}

export interface OverviewResponse {
  appName: string;
  appCode: string;
  description: string;
  features: FeatureItem[];
  kpis: KpiItem[];
  records: OperationRecord[];
  blacklist: BlacklistStats;
  stats: SystemStats;
}
