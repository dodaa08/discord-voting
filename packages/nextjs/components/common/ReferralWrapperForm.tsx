"use client";

import { Suspense } from "react";
import ReferralForm from "./ReferralForm";

export default function ReferralFormWrapper() {
  return (
    <Suspense fallback={null}>
      <ReferralForm />
    </Suspense>
  );
}

