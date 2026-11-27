export interface ChatAttachment {
  id: string;
  name: string;
  url: string;
  type: "image" | "document" | "pdf" | "audio" | "archive" | "other";
  size: string;
  duration?: string;
}

export interface ChatReplyPreview {
  id: string;
  senderName: string;
  content: string;
  hasAttachment?: boolean;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  senderRole?: string;
  senderDesignation?: string;
  content: string;
  timestamp: string; // ISO or formatted
  attachments?: ChatAttachment[];
  reactions?: Record<string, string[]>; // emoji -> array of user names/IDs
  isRead?: boolean;
  branchId?: string;
  branchName?: string;
  isPinned?: boolean;
  isStarred?: boolean;
  isUnsent?: boolean;
  deletedForUserIds?: string[];
  deletedFor?: string[];
  replyTo?: ChatReplyPreview;
}

export interface ChatParticipant {
  id: string;
  name: string;
  email: string;
  employeeId: string;
  avatar?: string;
  role?: string;
  designation?: string;
  branchId?: string;
  branchName?: string;
  isOnline?: boolean;
  lastSeen?: string;
}

export interface ChatConversation {
  id: string;
  type: "direct" | "group";
  name: string;
  avatar?: string;
  description?: string;
  branchId: string;
  branchName: string;
  participants: ChatParticipant[];
  createdBy: string;
  createdAt: string;
  lastMessage?: ChatMessage;
  unreadCount: number;
  isPinned?: boolean;
  pinnedMessageId?: string;
}

export interface NewGroupPayload {
  name: string;
  description?: string;
  branchId: string;
  branchName: string;
  memberIds: string[];
  createdBy?: string;
  participants?: ChatParticipant[];
}
