"use client";

import {
  UserPlus,
  CalendarCheck,
  FileText,
  Briefcase,
  Clock,
} from "lucide-react";
import { UserAvatar } from "@/components/common/UserAvatar";

const activities = [
  {
    id: 1,
    title: "New Employee Joined",
    description: "John Doe joined the Engineering team.",
    time: "5 mins ago",
    icon: UserPlus,
    color: "bg-blue-100 text-blue-600",
    avatar: "https://i.pravatar.cc/150?img=11",
  },
  {
    id: 2,
    title: "Attendance Updated",
    description: "Today's attendance has been successfully marked.",
    time: "25 mins ago",
    icon: CalendarCheck,
    color: "bg-green-100 text-green-600",
    avatar: "https://i.pravatar.cc/150?img=12",
  },
  {
    id: 3,
    title: "Leave Request Submitted",
    description: "Sarah Smith applied for 2 days leave.",
    time: "1 hour ago",
    icon: FileText,
    color: "bg-orange-100 text-orange-600",
    avatar: "https://i.pravatar.cc/150?img=5",
  },
  {
    id: 4,
    title: "Department Created",
    description: "Marketing department has been added.",
    time: "2 hours ago",
    icon: Briefcase,
    color: "bg-purple-100 text-purple-600",
    avatar: "https://i.pravatar.cc/150?img=15",
  },
  {
    id: 5,
    title: "Payroll Generated",
    description: "Monthly payroll has been processed.",
    time: "Yesterday",
    icon: Clock,
    color: "bg-pink-100 text-pink-600",
    avatar: "https://i.pravatar.cc/150?img=18",
  },
];

export default function RecentActivities() {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">

      {/* Header */}

      <div className="flex items-center justify-between border-b px-6 py-5">

        <div>

          <h2 className="text-xl font-semibold text-gray-800">
            Recent Activities
          </h2>

          <p className="text-sm text-gray-500">
            Latest actions across the organization
          </p>

        </div>

        <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700">
          View All
        </button>

      </div>

      {/* Activities */}

      <div className="max-h-[500px] overflow-y-auto">

        {activities.map((activity) => {

          const Icon = activity.icon;

          return (
            <div
              key={activity.id}
              className="flex items-start gap-4 border-b px-6 py-5 transition hover:bg-gray-50 last:border-none"
            >

              {/* Avatar */}
              <UserAvatar
                name={activity.title}
                src={activity.avatar}
                shape="circle"
                size="lg"
                className="h-12 w-12"
              />

              {/* Content */}

              <div className="flex-1">

                <div className="flex items-center justify-between">

                  <div>

                    <h3 className="font-semibold text-gray-800">
                      {activity.title}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      {activity.description}
                    </p>

                  </div>

                  <span className="text-xs text-gray-400">
                    {activity.time}
                  </span>

                </div>

                <div className="mt-3 flex items-center gap-2">

                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-full ${activity.color}`}
                  >
                    <Icon size={18} />
                  </div>

                  <span className="text-sm font-medium text-gray-600">
                    System Activity
                  </span>

                </div>

              </div>

            </div>
          );

        })}

      </div>

    </div>
  );
}