
export interface RetentionCohort {
    cohort: string;
    users: number;
    weeks: (number | null)[];
  }

  export interface RetentionMetric {
    title: string;
    value: string;
    change: string;
    positive: boolean;
  }

  export interface RetentionData {
    metrics: RetentionMetric[];
    cohorts: RetentionCohort[];
    weekLabels: string[];
  }
