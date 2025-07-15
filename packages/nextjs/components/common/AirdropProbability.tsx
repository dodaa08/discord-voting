"use client";

import { useUser } from "@account-kit/react";
import { Spinner } from "./Spinner";
import { useGetAccount } from "~~/hooks/api-hooks"; // adjust path as needed

const AirdropProbability = () => {
  const user = useUser();
  const accountAddress = user?.address;
  const { data, loading: isLoading } = useGetAccount(accountAddress || "");
  console.log(data,"data")
  if (!accountAddress) return null;

  return (
    <div className="flex colorful-gradient-border items-center gap-[0.8rem] rounded-full py-[0.6rem] px-[1.2rem] md:py-[0.8rem] md:px-[1.6rem] font-bold text-[0.8rem] md:text-[1.2rem]">
      <span>Your Reputation Score</span>
      {isLoading ? (
        <Spinner className="w-[1.6rem] h-[1.6rem]" />
      ) : (
        <p>{data?.reputation}</p>
      )}
    </div>
  );
};

export default AirdropProbability;
