import React from "react";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";

export default function ComponentLoading() {
  return (
    <div className="flex w-full items-center justify-center p-6">
      <LoadingSpinner
        brandCard
        text="Loading component data..."
        subtext="Please wait while modules finish initializing"
      />
    </div>
  );
}
