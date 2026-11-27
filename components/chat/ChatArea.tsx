"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Send,
  Paperclip,
  Smile,
  Info,
  Users,
  CheckCheck,
  ArrowLeft,
  Image as ImageIcon,
  FileText,
  FileSpreadsheet,
  FileArchive,
  File,
  Mic,
  Square,
  Play,
  Pause,
  Download,
  X,
  Music,
  Trash2,
  ExternalLink,
  Pin,
  PinOff,
  Star,
  CornerUpLeft,
  RotateCcw,
  Copy,
  MoreVertical,
} from "lucide-react";
import { ChatConversation, ChatMessage, ChatAttachment, ChatReplyPreview } from "@/types/chat";
import { UserAvatar } from "@/components/common/UserAvatar";
import toast from "react-hot-toast";

interface ChatAreaProps {
  conversation: ChatConversation | null;
  messages: ChatMessage[];
  currentUserId?: string;
  currentUserName?: string;
  currentUserAvatar?: string;
  currentUserRole?: string;
  currentUserDesignation?: string;
  onSendMessage: (
    content: string,
    attachments?: ChatAttachment[],
    replyTo?: ChatReplyPreview
  ) => void;
  onToggleInfo: () => void;
  onBackToSidebar?: () => void;
  onPinMessage?: (messageId: string, pin: boolean) => void;
  onStarMessage?: (messageId: string, star?: boolean) => void;
  onDeleteMessage?: (messageId: string) => void;
  onUnsendMessage?: (messageId: string) => void;
  onReactMessage?: (messageId: string, emoji: string) => void;
}

const QUICK_EMOJIS = ["👍", "❤️", "🚀", "🎉", "😊", "👏", "🔥", "🙏"];
const REACTION_EMOJIS = ["👍", "❤️", "😂", "😮", "🔥", "🎉"];

// Helper to determine document icon
function getDocIcon(type: string, name: string) {
  const lower = name.toLowerCase();
  if (type === "pdf" || lower.endsWith(".pdf")) {
    return <FileText className="text-rose-500 shrink-0" size={20} />;
  }
  if (lower.endsWith(".xls") || lower.endsWith(".xlsx") || lower.endsWith(".csv")) {
    return <FileSpreadsheet className="text-emerald-500 shrink-0" size={20} />;
  }
  if (type === "archive" || lower.endsWith(".zip") || lower.endsWith(".rar") || lower.endsWith(".7z")) {
    return <FileArchive className="text-amber-500 shrink-0" size={20} />;
  }
  if (
    type === "audio" ||
    lower.endsWith(".mp3") ||
    lower.endsWith(".wav") ||
    lower.endsWith(".webm") ||
    lower.endsWith(".m4a")
  ) {
    return <Music className="text-purple-500 shrink-0" size={20} />;
  }
  return <File className="text-indigo-500 shrink-0" size={20} />;
}

// Inline Custom Audio Player Bubble
function AudioPlayerBubble({
  url,
  duration,
  name,
  isMine,
}: {
  url: string;
  duration?: string;
  name?: string;
  isMine: boolean;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onLoadedMetadata = () => {
      if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
        setAudioDuration(audio.duration);
      }
    };
    const onEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("ended", onEnded);
    };
  }, []);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch((err) => {
          console.warn("Audio playback error:", err);
          toast.error("Unable to play audio");
        });
    }
  };

  const formatSeconds = (sec: number) => {
    if (isNaN(sec) || !isFinite(sec)) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const totalDurationStr = duration || (audioDuration > 0 ? formatSeconds(audioDuration) : "0:15");
  const progress = audioDuration > 0 ? (currentTime / audioDuration) * 100 : 0;

  return (
    <div
      className={`my-1.5 flex items-center gap-3 rounded-2xl p-2.5 min-w-[240px] max-w-sm transition ${
        isMine
          ? "bg-indigo-700/50 border border-indigo-400/30 text-white"
          : "bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100"
      }`}
    >
      <audio ref={audioRef} src={url} preload="metadata" />

      {/* Play/Pause Button */}
      <button
        type="button"
        onClick={togglePlay}
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-xs transition ${
          isMine
            ? "bg-white text-indigo-700 hover:bg-indigo-50"
            : "bg-indigo-600 text-white hover:bg-indigo-700"
        }`}
        title={isPlaying ? "Pause" : "Play"}
      >
        {isPlaying ? <Pause size={15} /> : <Play size={15} className="ml-0.5" />}
      </button>

      {/* Progress & Metadata */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between text-[10px] font-mono mb-1 opacity-80">
          <span className="truncate max-w-[120px] font-medium font-sans">
            {name || "Voice Memo"}
          </span>
          <span>
            {formatSeconds(currentTime)} / {totalDurationStr}
          </span>
        </div>

        {/* Scrub Bar */}
        <div
          className={`relative h-2 w-full cursor-pointer rounded-full overflow-hidden ${
            isMine ? "bg-indigo-900/40" : "bg-slate-300 dark:bg-slate-700"
          }`}
          onClick={(e) => {
            if (!audioRef.current || !audioDuration) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const pos = (e.clientX - rect.left) / rect.width;
            audioRef.current.currentTime = Math.max(0, Math.min(pos * audioDuration, audioDuration));
          }}
        >
          <div
            className={`h-full transition-all duration-100 ${
              isMine ? "bg-white" : "bg-indigo-600"
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Download Audio */}
      {url && (
        <a
          href={url}
          download={name || "voice_note.webm"}
          className={`p-1.5 rounded-lg transition shrink-0 ${
            isMine
              ? "text-indigo-200 hover:bg-indigo-800/60 hover:text-white"
              : "text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-700 dark:hover:text-white"
          }`}
          title="Download audio"
        >
          <Download size={13} />
        </a>
      )}
    </div>
  );
}

export function ChatArea({
  conversation,
  messages,
  currentUserId,
  currentUserName,
  currentUserAvatar,
  currentUserRole,
  currentUserDesignation,
  onSendMessage,
  onToggleInfo,
  onBackToSidebar,
  onPinMessage,
  onStarMessage,
  onDeleteMessage,
  onUnsendMessage,
  onReactMessage,
}: ChatAreaProps) {
  const [inputText, setInputText] = useState("");
  const [pendingAttachments, setPendingAttachments] = useState<ChatAttachment[]>([]);
  const [isAttachMenuOpen, setIsAttachMenuOpen] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<ChatAttachment | null>(null);

  // Replying To state (supports selecting from BOTH sides!)
  const [replyingTo, setReplyingTo] = useState<ChatMessage | null>(null);

  // Message menu dropdown state (open menu message ID)
  const [activeMenuMessageId, setActiveMenuMessageId] = useState<string | null>(null);
  const [activeReactionPickerMessageId, setActiveReactionPickerMessageId] = useState<string | null>(null);

  // Message scroll & highlight
  const messageRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [highlightedMessageId, setHighlightedMessageId] = useState<string | null>(null);

  // Live Audio Voice Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Hidden File Inputs
  const imageInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const inputBarRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new message if not replying
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, pendingAttachments]);

  // Clean up recording timer on unmount
  useEffect(() => {
    return () => {
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  // Lightbox escape key and close menus on click outside
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxImage(null);
        setActiveMenuMessageId(null);
        setActiveReactionPickerMessageId(null);
        setReplyingTo(null);
      }
    };
    const handleClickOutside = () => {
      setActiveMenuMessageId(null);
      setActiveReactionPickerMessageId(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("click", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("click", handleClickOutside);
    };
  }, []);

  // Scroll smoothly to any message and flash highlight
  const scrollToMessage = (messageId: string) => {
    const el = messageRefs.current[messageId];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      setHighlightedMessageId(messageId);
      setTimeout(() => {
        setHighlightedMessageId(null);
      }, 2200);
    } else {
      toast("Referenced message is earlier in history", { icon: "ℹ️" });
    }
  };

  if (!conversation) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center bg-slate-50/50 dark:bg-slate-900/50">
        <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400 shadow-md shadow-indigo-500/10">
          <Users size={32} />
        </div>
        <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
          Branch Collaboration & Chat
        </h3>
        <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
          Select any branch channel or start a direct conversation with your location colleagues.
        </p>
      </div>
    );
  }

  const isGroup = conversation.type === "group";

  // Visible messages (excluding those deleted by current user)
  const visibleMessages = messages.filter(
    (m) => !m.deletedForUserIds || !m.deletedForUserIds.includes(currentUserId || "emp-001")
  );

  // Active Pinned Message (find first pinned message)
  const pinnedMessage = visibleMessages.find(
    (m) => m.isPinned || m.id === conversation.pinnedMessageId
  );

  // Handle Send Form
  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() && pendingAttachments.length === 0) return;

    let replyPayload: ChatReplyPreview | undefined = undefined;
    if (replyingTo) {
      replyPayload = {
        id: replyingTo.id,
        senderName: replyingTo.senderName,
        content: replyingTo.content,
        hasAttachment: (replyingTo.attachments?.length || 0) > 0,
      };
    }

    onSendMessage(
      inputText.trim(),
      pendingAttachments.length > 0 ? pendingAttachments : undefined,
      replyPayload
    );
    setInputText("");
    setPendingAttachments([]);
    setReplyingTo(null);
    setIsAttachMenuOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const addEmoji = (emoji: string) => {
    setInputText((prev) => prev + emoji);
  };

  // Reply trigger (works from both left and right sides)
  const handleTriggerReply = (msg: ChatMessage) => {
    setReplyingTo(msg);
    inputBarRef.current?.focus();
    toast(`Replying to ${msg.senderName}`, { icon: "↩️" });
  };

  // Copy message content
  const handleCopyMessage = (content: string) => {
    navigator.clipboard?.writeText(content);
    toast.success("Message copied to clipboard");
    setActiveMenuMessageId(null);
  };

  // Handle File Uploads (Image / Document / Audio)
  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "image" | "document" | "audio"
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        const sizeKB = Math.round(file.size / 1024);
        const sizeStr = sizeKB > 1024 ? `${(sizeKB / 1024).toFixed(1)} MB` : `${sizeKB} KB`;

        let attachmentType: "image" | "document" | "pdf" | "audio" | "archive" | "other" = type;
        if (file.type.startsWith("image/")) attachmentType = "image";
        else if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"))
          attachmentType = "pdf";
        else if (file.name.toLowerCase().endsWith(".zip") || file.name.toLowerCase().endsWith(".rar"))
          attachmentType = "archive";
        else if (file.type.startsWith("audio/")) attachmentType = "audio";
        else attachmentType = "document";

        const newAtt: ChatAttachment = {
          id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: file.name,
          url: result,
          type: attachmentType,
          size: sizeStr,
          duration: attachmentType === "audio" ? "Audio Track" : undefined,
        };

        setPendingAttachments((prev) => [...prev, newAtt]);
        toast.success(`Attached ${file.name}`);
      };
      reader.readAsDataURL(file);
    });

    e.target.value = "";
    setIsAttachMenuOpen(false);
  };

  const removePendingAttachment = (id: string) => {
    setPendingAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  // Live Audio Recording Handlers
  const startRecording = async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        toast.error("Microphone is not supported in this browser environment.");
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64Audio = reader.result as string;
          const mins = Math.floor(recordingSeconds / 60);
          const secs = recordingSeconds % 60;
          const durStr = `${mins}:${secs < 10 ? "0" : ""}${secs}`;

          const voiceNote: ChatAttachment = {
            id: `att-voice-${Date.now()}`,
            name: `Voice_Memo_${new Date().toLocaleTimeString().replace(/\s+/g, "_")}.webm`,
            url: base64Audio,
            type: "audio",
            size: `${Math.max(1, Math.round(audioBlob.size / 1024))} KB`,
            duration: durStr === "0:00" ? "0:03" : durStr,
          };

          setPendingAttachments((prev) => [...prev, voiceNote]);
          toast.success("Voice note recorded and attached!");
        };
        reader.readAsDataURL(audioBlob);

        // Stop all audio tracks
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);
      recordTimerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
      toast("Recording started... Speak now", { icon: "🎙️" });
    } catch (err) {
      console.warn("Microphone access error:", err);
      toast.error("Microphone access denied. Please allow microphone permissions or attach an audio file.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
    }
  };

  const cancelRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.onstop = null;
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
      setIsRecording(false);
      setRecordingSeconds(0);
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
      toast("Recording discarded", { icon: "🗑️" });
    }
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
  };

  return (
    <div className="flex h-full flex-col bg-white dark:bg-slate-900 relative">
      {/* Hidden File Inputs */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => handleFileUpload(e, "image")}
      />
      <input
        ref={docInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip,.rar"
        multiple
        className="hidden"
        onChange={(e) => handleFileUpload(e, "document")}
      />
      <input
        ref={audioInputRef}
        type="file"
        accept="audio/*"
        multiple
        className="hidden"
        onChange={(e) => handleFileUpload(e, "audio")}
      />

      {/* Active Conversation Header */}
      <div className="flex h-16 items-center justify-between border-b border-slate-100 px-4 sm:px-6 dark:border-slate-800 shrink-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          {/* Mobile Back button */}
          {onBackToSidebar && (
            <button
              type="button"
              onClick={onBackToSidebar}
              className="sm:hidden rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ArrowLeft size={18} />
            </button>
          )}

          {isGroup ? (
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white font-bold shadow-xs">
              <Users size={18} />
            </div>
          ) : (
            <UserAvatar
              name={conversation.name}
              src={conversation.avatar}
              size="md"
              shape="circle"
              className="ring-2 ring-indigo-500/20"
            />
          )}

          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                {conversation.name}
              </h3>
              <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[9.5px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                {conversation.branchName}
              </span>
            </div>
            <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">
              {isGroup
                ? `${conversation.participants.length} team members • Branch channel`
                : "Direct Conversation • Same Branch"}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleInfo}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 transition shadow-xs"
          >
            <Info size={14} />
            <span className="hidden sm:inline">Details</span>
          </button>
        </div>
      </div>

      {/* Pinned Message Sticky Banner */}
      {pinnedMessage && (
        <div className="flex items-center justify-between border-b border-indigo-100 bg-gradient-to-r from-indigo-50/95 via-purple-50/80 to-indigo-50/90 px-4 py-2 text-xs dark:border-indigo-950/80 dark:from-indigo-950/50 dark:via-purple-950/40 dark:to-indigo-950/50 shadow-xs z-10 shrink-0">
          <div
            className="flex items-center gap-2.5 min-w-0 cursor-pointer flex-1 mr-2"
            onClick={() => scrollToMessage(pinnedMessage.id)}
            title="Click to jump to pinned message"
          >
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
              <Pin size={12} className="rotate-45" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-indigo-900 dark:text-indigo-200 text-[11px]">
                  Pinned Announcement
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                  • {pinnedMessage.senderName}
                </span>
              </div>
              <p className="truncate text-slate-600 dark:text-slate-300 text-[11px] leading-tight">
                {pinnedMessage.content ||
                  (pinnedMessage.attachments?.length
                    ? `[Attached: ${pinnedMessage.attachments[0].name}]`
                    : "Pinned item")}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => scrollToMessage(pinnedMessage.id)}
              className="rounded-lg px-2 py-0.5 text-[10.5px] font-bold text-indigo-700 hover:bg-indigo-100 dark:text-indigo-300 dark:hover:bg-indigo-900/60 transition"
            >
              Jump
            </button>
            {onPinMessage && (
              <button
                type="button"
                onClick={() => onPinMessage(pinnedMessage.id, false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-indigo-100 hover:text-slate-700 dark:hover:bg-indigo-900 dark:hover:text-slate-200 transition"
                title="Unpin message"
              >
                <PinOff size={13} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-slate-50/40 dark:bg-slate-950/30">
        {/* Branch Security Banner */}
        <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-2.5 text-center dark:border-indigo-950/60 dark:bg-indigo-950/20 max-w-md mx-auto shadow-xs">
          <p className="text-[11px] font-semibold text-indigo-900 dark:text-indigo-300">
            🔒 Branch Isolated: Channel members belong to <strong>{conversation.branchName}</strong>.
          </p>
        </div>

        {visibleMessages.length === 0 ? (
          <div className="py-12 text-center text-slate-400">
            <p className="text-xs font-semibold">No messages yet in this conversation</p>
            <p className="text-[11px] mt-1">
              Be the first to say hello or share photos, documents, and voice memos!
            </p>
          </div>
        ) : (
          visibleMessages.map((msg) => {
            const isMine =
              msg.senderId === currentUserId ||
              msg.senderId === "emp-001" ||
              msg.senderName === currentUserName;

            const isHighlighted = highlightedMessageId === msg.id;

            // Render Unsent Message State
            if (msg.isUnsent) {
              return (
                <div
                  key={msg.id}
                  ref={(el) => {
                    messageRefs.current[msg.id] = el;
                  }}
                  className={`flex items-end gap-2.5 ${isMine ? "justify-end" : "justify-start"}`}
                >
                  {!isMine && (
                    <UserAvatar
                      name={msg.senderName}
                      src={msg.senderAvatar}
                      size="sm"
                      shape="circle"
                      className="shrink-0 mb-1 opacity-50"
                    />
                  )}
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-100/70 px-3.5 py-2 text-xs italic text-slate-400 dark:border-slate-800 dark:bg-slate-800/50 shadow-xs">
                    <span>{isMine ? "You unsent a message" : "This message was unsent"}</span>
                    <span className="ml-2 font-mono text-[9px] not-italic opacity-70">
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={msg.id}
                ref={(el) => {
                  messageRefs.current[msg.id] = el;
                }}
                className={`group relative flex items-end gap-2.5 transition-all duration-300 ${
                  isMine ? "justify-end" : "justify-start"
                } ${isHighlighted ? "scale-101 ring-2 ring-amber-400/80 rounded-3xl p-1 bg-amber-50/20" : ""}`}
              >
                {!isMine && (
                  <UserAvatar
                    name={msg.senderName}
                    src={msg.senderAvatar}
                    size="sm"
                    shape="circle"
                    className="shrink-0 mb-1"
                  />
                )}

                {/* Message Bubble Container */}
                <div className="relative max-w-[85%] sm:max-w-md">
                  {/* Floating Action Toolbar on Hover (Both sides supported!) */}
                  <div
                    className={`absolute -top-4 z-20 hidden group-hover:flex items-center gap-0.5 rounded-full border border-slate-200 bg-white/95 px-1.5 py-0.5 shadow-md dark:border-slate-700 dark:bg-slate-800/95 backdrop-blur-xs transition ${
                      isMine ? "right-2" : "left-2"
                    }`}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {/* Quick Reaction Pill */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveReactionPickerMessageId(
                            activeReactionPickerMessageId === msg.id ? null : msg.id
                          );
                        }}
                        className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-amber-500 dark:hover:bg-slate-700 transition"
                        title="Add reaction"
                      >
                        <Smile size={13} />
                      </button>

                      {/* Emoji Picker Popover */}
                      {activeReactionPickerMessageId === msg.id && (
                        <div
                          className="absolute -top-10 left-0 z-30 flex items-center gap-1 rounded-full border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-700 dark:bg-slate-800"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {REACTION_EMOJIS.map((emoji) => (
                            <button
                              key={emoji}
                              type="button"
                              onClick={() => {
                                onReactMessage?.(msg.id, emoji);
                                setActiveReactionPickerMessageId(null);
                              }}
                              className="h-6 w-6 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center text-xs transition"
                            >
                              {emoji}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* ↩️ Reply (Available from BOTH left & right sides) */}
                    <button
                      type="button"
                      onClick={() => handleTriggerReply(msg)}
                      className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-700 dark:hover:text-indigo-400 transition"
                      title="Reply to this message"
                    >
                      <CornerUpLeft size={13} />
                    </button>

                    {/* ⭐ Star / Unstar */}
                    <button
                      type="button"
                      onClick={() => onStarMessage?.(msg.id)}
                      className={`rounded-full p-1 transition ${
                        msg.isStarred
                          ? "text-amber-500 hover:bg-amber-50"
                          : "text-slate-400 hover:bg-slate-100 hover:text-amber-500 dark:hover:bg-slate-700"
                      }`}
                      title={msg.isStarred ? "Unstar message" : "Star message"}
                    >
                      <Star
                        size={13}
                        className={msg.isStarred ? "fill-amber-400 text-amber-500" : ""}
                      />
                    </button>

                    {/* 📌 Pin / Unpin */}
                    <button
                      type="button"
                      onClick={() => onPinMessage?.(msg.id, !msg.isPinned)}
                      className={`rounded-full p-1 transition ${
                        msg.isPinned
                          ? "text-indigo-600 hover:bg-indigo-50"
                          : "text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-700"
                      }`}
                      title={msg.isPinned ? "Unpin message" : "Pin message"}
                    >
                      <Pin size={13} className={msg.isPinned ? "rotate-45" : ""} />
                    </button>

                    {/* ⋯ More Options Dropdown */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMenuMessageId(activeMenuMessageId === msg.id ? null : msg.id);
                        }}
                        className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-white transition"
                        title="More actions"
                      >
                        <MoreVertical size={13} />
                      </button>

                      {/* Dropdown Menu */}
                      {activeMenuMessageId === msg.id && (
                        <div
                          className={`absolute bottom-6 z-30 w-44 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-800 text-xs ${
                            isMine ? "right-0" : "left-0"
                          }`}
                          onClick={(e) => e.stopPropagation()}
                        >
                          {/* Copy Text */}
                          {msg.content && (
                            <button
                              type="button"
                              onClick={() => handleCopyMessage(msg.content)}
                              className="flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700 transition"
                            >
                              <Copy size={13} />
                              <span>Copy message</span>
                            </button>
                          )}

                          {/* Reply */}
                          <button
                            type="button"
                            onClick={() => {
                              handleTriggerReply(msg);
                              setActiveMenuMessageId(null);
                            }}
                            className="flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700 transition"
                          >
                            <CornerUpLeft size={13} />
                            <span>Reply</span>
                          </button>

                          {/* Star */}
                          <button
                            type="button"
                            onClick={() => {
                              onStarMessage?.(msg.id);
                              setActiveMenuMessageId(null);
                            }}
                            className="flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700 transition"
                          >
                            <Star size={13} className={msg.isStarred ? "fill-amber-400 text-amber-500" : ""} />
                            <span>{msg.isStarred ? "Unstar" : "Star message"}</span>
                          </button>

                          {/* Pin */}
                          <button
                            type="button"
                            onClick={() => {
                              onPinMessage?.(msg.id, !msg.isPinned);
                              setActiveMenuMessageId(null);
                            }}
                            className="flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700 transition"
                          >
                            <Pin size={13} />
                            <span>{msg.isPinned ? "Unpin message" : "Pin message"}</span>
                          </button>

                          <div className="my-1 border-t border-slate-100 dark:border-slate-700" />

                          {/* Delete for Me */}
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteMessage?.(msg.id);
                              setActiveMenuMessageId(null);
                            }}
                            className="flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-slate-600 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-300 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 transition"
                          >
                            <Trash2 size={13} />
                            <span>Delete for me</span>
                          </button>

                          {/* Unsend message (Only if isMine) */}
                          {isMine && (
                            <button
                              type="button"
                              onClick={() => {
                                onUnsendMessage?.(msg.id);
                                setActiveMenuMessageId(null);
                              }}
                              className="flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 font-semibold transition"
                            >
                              <RotateCcw size={13} />
                              <span>Unsend for everyone</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Main Bubble */}
                  <div
                    className={`rounded-3xl p-3.5 shadow-xs transition ${
                      isMine
                        ? "rounded-br-xs bg-gradient-to-r from-indigo-600 to-indigo-700 text-white"
                        : "rounded-bl-xs border border-slate-200/90 bg-white text-slate-800 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100"
                    }`}
                  >
                    {/* Sender Name for group chats if not mine */}
                    {!isMine && (
                      <div className="mb-1.5 flex items-center gap-1.5">
                        <span className="font-bold text-[11px] text-slate-900 dark:text-white">
                          {msg.senderName}
                        </span>
                        {msg.senderRole && (
                          <span className="rounded bg-slate-100 px-1 py-0.2 text-[9px] font-bold uppercase text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                            {msg.senderRole}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Quoted Replying Message Snippet */}
                    {msg.replyTo && (
                      <div
                        className={`mb-2 cursor-pointer rounded-xl p-2 text-left border-l-4 transition text-[11px] ${
                          isMine
                            ? "border-white bg-black/15 text-white hover:bg-black/25"
                            : "border-indigo-600 bg-slate-100 dark:bg-slate-700/60 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          scrollToMessage(msg.replyTo!.id);
                        }}
                        title="Click to jump to quoted message"
                      >
                        <p className="font-bold text-[10.5px] opacity-90">
                          {msg.replyTo.senderName}
                        </p>
                        <p className="truncate opacity-80">
                          {msg.replyTo.content ||
                            (msg.replyTo.hasAttachment ? "[Attachment]" : "Message")}
                        </p>
                      </div>
                    )}

                    {/* Render Attachments (Photos, Docs, Audio) */}
                    {msg.attachments && msg.attachments.length > 0 && (
                      <div className="mb-2 space-y-2">
                        {msg.attachments.map((att) => {
                          // Image attachment
                          if (att.type === "image") {
                            return (
                              <div
                                key={att.id}
                                className="overflow-hidden rounded-2xl border border-black/10 bg-black/5 dark:bg-white/5 cursor-pointer group relative"
                                onClick={() => setLightboxImage(att)}
                              >
                                <img
                                  src={att.url}
                                  alt={att.name}
                                  className="max-h-60 w-full object-cover transition duration-200 group-hover:scale-102"
                                />
                                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-xs font-semibold gap-1">
                                  <ExternalLink size={14} />
                                  <span>Click to preview</span>
                                </div>
                                <div className="p-2 text-[10px] truncate opacity-80 flex items-center justify-between">
                                  <span className="truncate">{att.name}</span>
                                  <span className="font-mono text-[9px] ml-2 shrink-0">
                                    {att.size}
                                  </span>
                                </div>
                              </div>
                            );
                          }

                          // Audio voice memo attachment
                          if (att.type === "audio") {
                            return (
                              <AudioPlayerBubble
                                key={att.id}
                                url={att.url}
                                duration={att.duration}
                                name={att.name}
                                isMine={isMine}
                              />
                            );
                          }

                          // Document / PDF / Archive attachment
                          return (
                            <div
                              key={att.id}
                              className={`flex items-center justify-between gap-3 rounded-2xl p-2.5 border transition ${
                                isMine
                                  ? "bg-indigo-700/50 border-indigo-400/30 text-white"
                                  : "bg-slate-50 dark:bg-slate-700/60 border-slate-200 dark:border-slate-600 text-slate-800 dark:text-slate-100"
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white dark:bg-slate-800 shadow-xs">
                                  {getDocIcon(att.type, att.name)}
                                </div>
                                <div className="min-w-0">
                                  <p className="truncate text-xs font-semibold leading-tight">
                                    {att.name}
                                  </p>
                                  <span className="text-[10px] opacity-70 font-mono">
                                    {att.size} • {att.type.toUpperCase()}
                                  </span>
                                </div>
                              </div>

                              <a
                                href={att.url}
                                download={att.name}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition ${
                                  isMine
                                    ? "bg-white/20 hover:bg-white text-white hover:text-indigo-700"
                                    : "bg-slate-200 dark:bg-slate-600 hover:bg-indigo-600 hover:text-white text-slate-700 dark:text-slate-200"
                                }`}
                                title="Download document"
                              >
                                <Download size={14} />
                              </a>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Message Text Content */}
                    {msg.content && (
                      <p className="text-xs leading-relaxed whitespace-pre-wrap break-words">
                        {msg.content}
                      </p>
                    )}

                    {/* Timestamp & Read Indicator & Starred & Pinned Badges */}
                    <div
                      className={`mt-1.5 flex items-center justify-end gap-1.5 text-[9.5px] ${
                        isMine ? "text-indigo-200" : "text-slate-400"
                      }`}
                    >
                      {/* Pinned pill */}
                      {msg.isPinned && (
                        <span className="flex items-center gap-0.5 rounded-full bg-indigo-500/30 px-1.5 py-0.2 text-[9px] font-bold text-amber-300">
                          <Pin size={9} className="rotate-45" />
                          <span>Pinned</span>
                        </span>
                      )}

                      {/* Starred badge */}
                      {msg.isStarred && (
                        <Star size={10} className="fill-amber-400 text-amber-400" />
                      )}

                      <span>{msg.timestamp}</span>
                      {isMine && <CheckCheck size={12} className="text-indigo-300" />}
                    </div>
                  </div>

                  {/* Reaction Badges Row */}
                  {msg.reactions && Object.keys(msg.reactions).length > 0 && (
                    <div
                      className={`mt-1 flex flex-wrap items-center gap-1 ${
                        isMine ? "justify-end" : "justify-start"
                      }`}
                    >
                      {Object.entries(msg.reactions).map(([emoji, users]) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => onReactMessage?.(msg.id, emoji)}
                          className={`flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold transition ${
                            Boolean(currentUserName && users.includes(currentUserName))
                              ? "border-indigo-400 bg-indigo-50 text-indigo-700 dark:border-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                              : "border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                          }`}
                          title={`Reacted by: ${users.join(", ")}`}
                        >
                          <span>{emoji}</span>
                          <span className="font-mono text-[9px]">{users.length}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input Area */}
      <div className="border-t border-slate-100 p-3 sm:p-4 dark:border-slate-800 bg-white dark:bg-slate-900 relative">
        {/* Replying To Banner Preview (Above input bar) */}
        {replyingTo && (
          <div className="mb-2.5 flex items-center justify-between rounded-2xl border border-indigo-200 bg-indigo-50/90 px-3.5 py-2 text-xs text-indigo-950 dark:border-indigo-900 dark:bg-indigo-950/70 dark:text-indigo-100 shadow-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-7 w-1 rounded-full bg-indigo-600" />
              <div className="min-w-0">
                <p className="font-bold text-[11px] text-indigo-700 dark:text-indigo-300">
                  Replying to {replyingTo.senderName}
                </p>
                <p className="truncate text-[11px] opacity-80 max-w-sm">
                  {replyingTo.content ||
                    (replyingTo.attachments?.length
                      ? `[Attachment: ${replyingTo.attachments[0].name}]`
                      : "Message")}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setReplyingTo(null)}
              className="rounded-lg p-1 text-slate-400 hover:bg-indigo-200/60 hover:text-slate-700 dark:hover:bg-indigo-900 transition"
              title="Cancel reply"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {/* Pending Attachments Staging Shelf */}
        {pendingAttachments.length > 0 && (
          <div className="mb-2.5 flex items-center gap-2 overflow-x-auto pb-1.5 pt-0.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 shrink-0">
              Attachments ({pendingAttachments.length}):
            </span>
            {pendingAttachments.map((att) => (
              <div
                key={att.id}
                className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-2.5 py-1.5 text-xs text-indigo-900 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-200 shrink-0 shadow-xs"
              >
                {att.type === "image" ? (
                  <img src={att.url} alt={att.name} className="h-6 w-6 rounded-md object-cover" />
                ) : (
                  getDocIcon(att.type, att.name)
                )}
                <div className="max-w-[140px] truncate">
                  <span className="truncate font-semibold text-[11px] block">{att.name}</span>
                  <span className="text-[9px] opacity-70 font-mono">
                    {att.size} {att.duration ? `• ${att.duration}` : ""}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => removePendingAttachment(att.id)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-indigo-100 hover:text-rose-600 dark:hover:bg-indigo-900"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Live Audio Voice Recorder Bar (When Recording) */}
        {isRecording ? (
          <div className="flex items-center justify-between rounded-2xl border-2 border-rose-500 bg-rose-50/80 px-4 py-2.5 dark:border-rose-600 dark:bg-rose-950/40 animate-pulse">
            <div className="flex items-center gap-3">
              <span className="flex h-3 w-3 rounded-full bg-rose-600 animate-ping" />
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-rose-700 dark:text-rose-300">
                  Recording Voice Note
                </span>
                <span className="font-mono text-xs font-bold text-rose-800 dark:text-rose-200 bg-rose-200/60 dark:bg-rose-900/60 px-2 py-0.5 rounded-md">
                  {formatTimer(recordingSeconds)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={cancelRecording}
                className="flex items-center gap-1 rounded-xl bg-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-rose-200 hover:text-rose-800 dark:bg-slate-800 dark:text-slate-300 transition"
              >
                <Trash2 size={13} />
                <span>Cancel</span>
              </button>

              <button
                type="button"
                onClick={stopRecording}
                className="flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-md hover:bg-rose-700 transition"
              >
                <Square size={13} fill="currentColor" />
                <span>Done & Attach</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Quick Emojis Bar */}
            <div className="mb-2 flex items-center gap-1 overflow-x-auto pb-1 text-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1 shrink-0">
                Quick:
              </span>
              {QUICK_EMOJIS.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => addEmoji(e)}
                  className="rounded-lg px-1.5 py-0.5 hover:bg-slate-100 dark:hover:bg-slate-800 transition text-xs"
                >
                  {e}
                </button>
              ))}
            </div>

            {/* Input Form & Action Controls */}
            <form onSubmit={handleSend} className="flex items-center gap-2 relative">
              {/* Attachment Popover Toggle */}
              <div className="relative">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsAttachMenuOpen((v) => !v);
                  }}
                  className={`flex h-10 w-10 items-center justify-center rounded-2xl border transition shadow-xs ${
                    isAttachMenuOpen
                      ? "border-indigo-500 bg-indigo-50 text-indigo-600 dark:border-indigo-600 dark:bg-indigo-950/60"
                      : "border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                  title="Attach Photo, Document, or Audio"
                >
                  <Paperclip size={17} />
                </button>

                {/* Attach Popover Menu */}
                {isAttachMenuOpen && (
                  <div
                    className="absolute bottom-12 left-0 z-30 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-800 dark:bg-slate-800"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Add Multimedia
                    </p>

                    {/* Photos & Images */}
                    <button
                      type="button"
                      onClick={() => imageInputRef.current?.click()}
                      className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 dark:text-slate-200 dark:hover:bg-slate-700/60 transition"
                    >
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
                        <ImageIcon size={15} />
                      </div>
                      <div className="text-left">
                        <p className="leading-tight">Photo & Images</p>
                        <span className="text-[9.5px] text-slate-400 font-normal">PNG, JPG, WebP</span>
                      </div>
                    </button>

                    {/* Documents & PDFs */}
                    <button
                      type="button"
                      onClick={() => docInputRef.current?.click()}
                      className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-600 dark:text-slate-200 dark:hover:bg-slate-700/60 transition"
                    >
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
                        <FileText size={15} />
                      </div>
                      <div className="text-left">
                        <p className="leading-tight">Documents & Files</p>
                        <span className="text-[9.5px] text-slate-400 font-normal">
                          PDF, DOC, XLS, ZIP
                        </span>
                      </div>
                    </button>

                    {/* Audio File Upload */}
                    <button
                      type="button"
                      onClick={() => audioInputRef.current?.click()}
                      className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-purple-50 hover:text-purple-600 dark:text-slate-200 dark:hover:bg-slate-700/60 transition"
                    >
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-100 text-purple-600 dark:bg-purple-950 dark:text-purple-400">
                        <Music size={15} />
                      </div>
                      <div className="text-left">
                        <p className="leading-tight">Audio File</p>
                        <span className="text-[9.5px] text-slate-400 font-normal">MP3, WAV, AAC</span>
                      </div>
                    </button>
                  </div>
                )}
              </div>

              {/* Text Input */}
              <div className="relative flex-1">
                <input
                  ref={inputBarRef}
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={
                    replyingTo
                      ? `Replying to ${replyingTo.senderName}...`
                      : `Message ${conversation.name}... (Press Enter to send)`
                  }
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-4 pr-10 text-xs text-slate-900 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white placeholder:text-slate-400 shadow-xs"
                />
              </div>

              {/* Live Voice Recording Mic Button */}
              <button
                type="button"
                onClick={startRecording}
                className="flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 transition shadow-xs"
                title="Record Voice Note"
              >
                <Mic size={17} />
              </button>

              {/* Send Button */}
              <button
                type="submit"
                disabled={!inputText.trim() && pendingAttachments.length === 0}
                className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-600/30 transition hover:bg-indigo-700 disabled:opacity-40 shrink-0"
              >
                <Send size={16} />
              </button>
            </form>
          </>
        )}
      </div>

      {/* Lightbox Modal for Photo Preview */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-4xl rounded-3xl bg-slate-900 p-3 shadow-2xl border border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Lightbox Header */}
            <div className="flex items-center justify-between pb-3 px-2 border-b border-slate-800 text-white">
              <div className="min-w-0 pr-4">
                <p className="truncate text-xs font-bold">{lightboxImage.name}</p>
                <span className="text-[10px] text-slate-400 font-mono">{lightboxImage.size}</span>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={lightboxImage.url}
                  download={lightboxImage.name}
                  className="flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-indigo-600 hover:text-white transition"
                >
                  <Download size={14} />
                  <span>Download</span>
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxImage(null)}
                  className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Lightbox Main Image */}
            <div className="mt-3 flex items-center justify-center max-h-[75vh] overflow-hidden rounded-2xl bg-black/40">
              <img
                src={lightboxImage.url}
                alt={lightboxImage.name}
                className="max-h-[75vh] w-auto object-contain rounded-xl"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
