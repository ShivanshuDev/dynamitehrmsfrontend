export type BroadcastPriority = "critical" | "high" | "normal" | "low";

export type BroadcastCategory =
  | "announcement"
  | "emergency"
  | "hr_policy"
  | "it_maintenance"
  | "kudos"
  | "townhall";

export type BroadcastChannel = "in_app" | "email" | "push" | "sms";

export type BroadcastTargetType =
  | "all"
  | "individual"
  | "group"
  | "department"
  | "branch"
  | "designation";

export type BroadcastStatus = "draft" | "scheduled" | "active" | "archived" | "cancelled";

export interface BroadcastAudienceFilter {
  targetType: BroadcastTargetType;
  departments?: string[];
  branches?: string[];
  designations?: string[];
  groups?: string[];
  employeeIds?: string[];
  excludeEmployeeIds?: string[];
}

export interface BroadcastAttachment {
  id: string;
  name: string;
  size: string;
  type: string;
  dataUrl?: string;
  uploadedAt?: string;
}

export interface BroadcastMention {
  type: "department" | "employee" | "group";
  id: string;
  label: string;
  avatar?: string;
}

export interface BroadcastReaction {
  emoji: string;
  label: string;
  count: number;
  users: string[]; // employee IDs
}

export interface BroadcastComment {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeAvatar?: string;
  employeeRole?: string;
  department?: string;
  content: string;
  createdAt: string;
}

export type BroadcastFeedViewMode = "cards" | "table";

export interface BroadcastActionButton {
  label: string;
  url: string;
  variant?: "primary" | "secondary" | "danger";
}

export interface BroadcastMessage {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: BroadcastCategory;
  priority: BroadcastPriority;
  channels: BroadcastChannel[];
  audience: BroadcastAudienceFilter;
  targetRecipientCount: number;
  sender: {
    id: string;
    name: string;
    email: string;
    role: string;
    avatar?: string;
  };
  createdAt: string;
  scheduledAt?: string | null;
  expiresAt?: string | null;
  status: BroadcastStatus;

  // Compliance & Sign-off Tracking
  requireAcknowledgment: boolean;
  acknowledgmentDeadline?: string | null;
  totalAcknowledged: number;
  totalDelivered: number;
  totalRead: number;

  // Rich metadata & social engagement
  bannerImage?: string | null;
  actionButton?: BroadcastActionButton | null;
  attachments?: BroadcastAttachment[];
  tags?: string[];
  pinned?: boolean;
  mentions?: BroadcastMention[];
  reactions?: BroadcastReaction[];
  comments?: BroadcastComment[];
  allowComments?: boolean;
}

export interface BroadcastRecipientAudit {
  id: string;
  broadcastId: string;
  employeeId: string;
  employeeName: string;
  employeeEmail: string;
  department: string;
  branch: string;
  designation: string;
  deliveredAt: string;
  readAt?: string | null;
  acknowledgedAt?: string | null;
  status: "pending" | "read" | "acknowledged";
  channelsDelivered: BroadcastChannel[];
  notes?: string;
}

export interface BroadcastTemplate {
  id: string;
  title: string;
  category: BroadcastCategory;
  priority: BroadcastPriority;
  defaultChannels: BroadcastChannel[];
  subjectTemplate: string;
  bodyTemplate: string;
  requireAcknowledgmentDefault: boolean;
  description: string;
}

export interface BroadcastStats {
  totalBroadcasts: number;
  activeAlerts: number;
  deliverySuccessRate: number;
  totalAudienceReached: number;
  pendingAcknowledgments: number;
  scheduledCount: number;
  totalActive?: number;
  criticalUrgentCount?: number;
  averageAcknowledgmentRate?: number;
  totalDeliveredThisMonth?: number;
}
