/**
 * Apache Kafka Enterprise Event-Driven Architecture Contracts
 * Standard data contracts for message streams, topic partitioning,
 * idempotent producers, consumer groups, Dead Letter Queues (DLQ), and cluster telemetry.
 */

export type KafkaTopic =
  | "hrms.broadcasts.dispatch"
  | "hrms.broadcasts.acks"
  | "hrms.broadcasts.social"
  | "hrms.attendance.punches"
  | "hrms.attendance.regularizations"
  | "hrms.payroll.disbursements"
  | "hrms.payroll.tax-ledger"
  | "hrms.employee.lifecycle"
  | "hrms.leave.requisitions"
  | "hrms.assets.custody"
  | "hrms.audit.trail"
  | "hrms.auth.logins"
  | "hrms.auth.security"
  | "hrms.gatepass.lifecycle"
  | "hrms.visitor.lifecycle"
  | "hrms.turnstile.blacklist"
  | "hrms.expenses.disbursements"
  | "hrms.reports.dispatches"
  | "hrms.recruitment.pipeline"
  | "hrms.tasks.orchestration"
  | "hrms.system.dlq";

export interface KafkaHeaders {
  correlationId?: string;
  traceId?: string;
  producerId?: string;
  idempotencyKey?: string;
  schemaVersion?: string;
  timestamp?: number;
  sourceModule?: string;
  senderId?: string;
  companyId?: string;
  branchId?: string;
  [key: string]: string | number | boolean | undefined;
}

export interface KafkaMessage<T = unknown> {
  id: string;
  topic: KafkaTopic;
  partition: number;
  offset: number;
  key: string | null;
  value: T;
  headers: KafkaHeaders;
  timestamp: number;
  sizeBytes: number;
}

export interface KafkaProducerRecord<T = unknown> {
  topic: KafkaTopic;
  key?: string | null;
  value: T;
  headers?: Partial<KafkaHeaders>;
  partition?: number; // Optional explicit partition override
}

export interface KafkaProducerConfig {
  acks?: "all" | -1 | 1 | 0;
  timeoutMs?: number;
  retries?: number;
  idempotent?: boolean;
}

export interface KafkaConsumerConfig {
  groupId: string;
  topics: KafkaTopic[];
  fromBeginning?: boolean;
  autoCommit?: boolean;
  autoCommitIntervalMs?: number;
  maxRetryAttempts?: number;
  backoffInitialMs?: number;
  backoffMaxMs?: number;
}

export interface KafkaPartitionState {
  partitionId: number;
  leaderBrokerId: number;
  isr: number[]; // In-Sync Replicas
  earliestOffset: number;
  highWatermark: number;
  messageCount: number;
}

export interface KafkaTopicMetadata {
  topic: KafkaTopic;
  partitionCount: number;
  replicationFactor: number;
  partitions: KafkaPartitionState[];
  retentionMs: number;
  description: string;
  category: "communications" | "time_finance" | "workforce" | "governance" | "system";
}

export interface KafkaConsumerGroup {
  groupId: string;
  memberId: string;
  topics: KafkaTopic[];
  assignedPartitions: { topic: KafkaTopic; partition: number }[];
  committedOffsets: Record<string, number>; // Format: `${topic}-${partition}` -> offset
  currentLag: number;
  status: "stable" | "rebalancing" | "dead";
}

export interface KafkaDeadLetterItem<T = unknown> {
  id: string;
  originalTopic: KafkaTopic;
  originalPartition: number;
  originalOffset: number;
  key: string | null;
  payload: T;
  headers: KafkaHeaders;
  errorReason: string;
  errorStack?: string;
  failureTimestamp: number;
  retryCount: number;
  status: "quarantined" | "redriven" | "discarded";
}

export interface KafkaClusterMetrics {
  brokerId: number;
  brokerHost: string;
  clusterId: string;
  status: "online" | "degraded" | "offline";
  totalTopics: number;
  totalPartitions: number;
  totalMessagesLogged: number;
  throughputInMsgsPerSec: number;
  throughputInBytesPerSec: number;
  totalConsumerLag: number;
  deadLetterQueueCount: number;
  uptimeSeconds: number;
  lastSyncTimestamp: number;
}
