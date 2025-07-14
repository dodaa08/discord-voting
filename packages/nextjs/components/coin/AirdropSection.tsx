"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import ErrorMsg from "../common/ErrorMsg";
import { Spinner } from "../common/Spinner";
import AirdropButton from "./ClaimButton";
import { useUser } from "@account-kit/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { formatEther } from "viem";
import { useContractReads } from "wagmi";
import { AirdropContractABI } from "~~/constants/abis";
import { fetchAirdrop } from "~~/graphql/graphQlClient2";
import { useTokenStore } from "~~/stores/tokenStore";
import { getMerkleProof } from "~~/hooks/api-hooks";
function AirdropSection() {
  const { subgraphData, isLoading, tokenAddress, metadata } = useTokenStore();
  const user = useUser();
  const queryClient = useQueryClient();

  useEffect(() => {
    const fetchMerkle = async () => {
      if (!userAddress || !tokenAddress) return;
      try {
        const res = await getMerkleProof(userAddress, "0xeE3F0850e16eC987EFeEbdc0Ca847a25042e43d0");
        console.log(res, "res")
      } catch (err: any) {


      } finally {

      }
    };

    fetchMerkle();
  }, [user?.address, tokenAddress]);
  const userAddress = user?.address || "";
  const {
    data: airdropData,
    isLoading: isFetchingProof,
    isError: proofError,
    error: proofErrorObj,
  } = useQuery({
    queryKey: ["airdrop", userAddress, tokenAddress],
    queryFn: () => fetchAirdrop(userAddress, tokenAddress),
    enabled: user?.address && userAddress.length > 0 && tokenAddress.length > 0,
  });

  // ---------------------------------------------
  // 2) Pull out merkleProof, merkleRoot, totalAmount from fetched data
  // ---------------------------------------------
  const merkleProof = useMemo(() => airdropData?.merkleProof ?? [], [airdropData]);
  const merkleRoot = useMemo(() => airdropData?.merkleRoot ?? "", [airdropData]);
  const totalAmount = useMemo(() => airdropData?.totalAmount ?? "0", [airdropData]);

  // ---------------------------------------------
  // 3) On-chain reads: totalAirdropAmount() & canClaim(account, proof[])
  // ---------------------------------------------
  const { data } = useContractReads({
    contracts: [
      {
        address: subgraphData?.airdropContract,
        abi: AirdropContractABI,
        functionName: "totalAirdropAmount",
      },
      {
        address: subgraphData?.airdropContract,
        abi: AirdropContractABI,
        functionName: "canClaim",
        args: [userAddress, merkleProof],
      },
    ],
    query: {
      enabled:
        !!subgraphData?.airdropContract && user?.address && userAddress.length > 0 && merkleProof.length > 0,
    },
  });

  const claimAmount = data?.[0].result ? Number(formatEther(BigInt(data[0].result.toString()))) / 2 : 0;
  const canClaim = data?.[1].result ?? false;

  const claimLoading = (isFetchingProof || isLoading || !metadata) && !proofError;
  const claimReady = !claimLoading;

  const handleSuccess = function () {
    queryClient.invalidateQueries({ queryKey: ["airdrop", userAddress, tokenAddress] });
  };

  // ---------------------------------------------
  // 5) Render
  // ---------------------------------------------
  return (
    <div className="tabs-wrapper gap-0 md:min-h-[20.5rem] justify-between">
      <div className="p-[0.6rem]">
        <h3 className="font-bold leading-tight text-[1.2rem] md:text-[1.8rem] mb-[1rem]">Airdrop</h3>

        {claimLoading && (
          <p className="text-[1.4rem] text-white/80 mb-[1rem] flex-grow grid place-content-center">
            <Spinner />
          </p>
        )}

        {claimReady && (
          <div className="text-[1rem] md:text-[1.6rem] mb-[0.8rem] md:mb-[1.6rem]">
            {canClaim ? (
              <p className="flex flex-col">
                <span className="font-mono leading-none mb-[0.4rem] space-x-[0.4rem]">
                  <span className="tracking-wider text-[2.4rem] md:text-[5rem]  font-semibold">{claimAmount}</span>
                  <span className="uppercase">{subgraphData?.symbol}</span>
                </span>
                <span className="text-[1.2rem] text-white/80">( Allocation from this airdrop )</span>
              </p>
            ) : (
              <div className="space-y-[0.4rem]">
                {claimAmount ? (
                  <p className="flex flex-col">
                    <span className="font-mono leading-none mb-[0.4rem] space-x-[0.4rem] text-white/40">
                      <span className="tracking-wider text-[2.4rem] md:text-[5rem] font-semibold relative">
                        <span>{claimAmount}</span>
                        <span className="inline-block h-[4px] absolute w-full top-1/2 -translate-y-1/2 bg-white right-0"></span>
                      </span>
                      <span className="uppercase">{subgraphData?.symbol}</span>
                    </span>
                    <span className="text-[0.8rem] md:text-[1.2rem] text-white/80">( You have already claimed )</span>
                  </p>
                ) : (
                  <p className="mb-[0.4rem]">
                    You do not have any allocation. (Increase your
                    <span className="text-accent-500 font-bold inline-block mx-[0.4rem]">&apos;diamond hand&apos;</span>
                    to get in the next airdrop)
                  </p>
                )}
                <p className="text-[0.8rem] md:text-[1.2rem] text-white/80">
                  Learn how to increase your diamond hand from{" "}
                  <Link href="/" className="text-accent-500 hover:underline">
                    here
                  </Link>
                </p>
              </div>
            )}
          </div>
        )}

        {proofError && (proofErrorObj as any)?.status !== 404 && (
          <div className="mb-[1.6rem]">
            <ErrorMsg errorText={(proofErrorObj as Error).message} errorType="Claim" />
          </div>
        )}
        {/* // backend call -- can claim */}
        <AirdropButton onSuccess={handleSuccess} tokenAddress={tokenAddress} />
      </div>
    </div>
  );
}

export default AirdropSection;
