import React from "react";
import { ProfileSkeleton } from "@/components/common/LoadingSkeleton";

export default function EmployeeProfileLoading() {
  return (
    <div className="space-y-6 pb-12">
      <ProfileSkeleton />
    </div>
  );
}
