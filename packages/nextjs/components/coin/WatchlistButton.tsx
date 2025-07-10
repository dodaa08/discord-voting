import React, { useEffect } from "react";
import { Spinner } from "../common/Spinner";
import { useMutation } from "@tanstack/react-query";
import { Star } from "lucide-react";
import toast from "react-hot-toast";
import { createWatchlist } from "~~/graphql/graphQlClient2";

type WatchlistButtonProps = {
  accountId: string | undefined;
  tokenId: string;
  isWatchlisted: boolean;
};

const WatchlistButton: React.FC<WatchlistButtonProps> = ({ accountId, tokenId, isWatchlisted }) => {
  const handleCreateWatchlist = function (accountId: string | undefined, tokenId: string) {
    if (!accountId) throw new Error("Please connect your account to add to watchlist");
    return createWatchlist(accountId, tokenId);
  };

  const mutation = useMutation({
    mutationFn: () => handleCreateWatchlist(accountId, tokenId),
    onSuccess: () => {
      console.log("✅ Added to watchlist");
    },
    onError: (err: any) => {
      console.error("❌ Failed to add to watchlist:", err);
    },
  });

  const { mutate, isPending, isError, isSuccess, error } = mutation;

  useEffect(() => {
    if (isError) {
      toast.error((error as Error).message);
    }
  }, [isError, error]);

  return (
    <button
      onClick={() => mutate()}
      disabled={isPending}
      className="p-1 rounded-full hover:bg-gray-100 focus:outline-none"
      aria-label="Add to watchlist"
    >
      {isPending ? (
        <Spinner className="w-[1.6rem] h-[1.6rem]" />
      ) : isWatchlisted ? (
        <Star className={`w-[1.6rem] h-[1.6rem] fill-white`} />
      ) : (
        <Star className={`w-[1.6rem] h-[1.6rem] `} />
      )}
    </button>
  );
};

export default WatchlistButton;
