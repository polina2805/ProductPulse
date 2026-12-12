
export interface Metric {
    title: string;
    value: string;
    change: string;
    positive: boolean;
    description: string;
  }

  export interface ActivityData {
    day: string;
    users: number;
  }

  export interface AnalyticsActivityData {
    day: string;
    users: number;
    events: number;
  }

  export interface EventData {
    name: string;
    value: number;
  }

  export interface AnalyticsMetric {
    title: string;
    value: string;
    change: string;
    description: string;
  }

  export interface FunnelStage {
    name: string;
    description: string;
    value: number;
    color: string;
  }
