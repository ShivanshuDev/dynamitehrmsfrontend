import React from "react";
import {
  PageHeaderSkeleton,
  SettingsSkeleton,
} from "@/components/common/LoadingSkeleton";

export default function SettingsLoading() {
  return (
    <div className="space-y-6 pb-12">
      <PageHeaderSkeleton />
      <SettingsSkeleton />
    </div>
  );
}
