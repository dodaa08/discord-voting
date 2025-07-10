"use client";

import HoverButton from "~~/components/common/HoverButton";
import { DownChevronArrow } from "~~/icons/actions";

interface LoadMoreButtonProps {
  // Define the props interface
  handleClick: () => Promise<any>; // onClick is a function that returns a Promise (as fetchNextPage does)
  disabled?: boolean; // disabled is an optional boolean
}

const LoadMoreButton: React.FC<LoadMoreButtonProps> = ({ handleClick, disabled }) => {
  return (
    <HoverButton handleOnClick={() => !disabled && handleClick()} disabled={disabled}>
      {disabled ? (
        <div className="flex items-center gap-[0.8rem]">
          <span>Loading more tokens...</span>
          <div className="w-5 h-5 border-2 border-primary-800 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="flex items-center gap-[0.8rem]">
          <span>Load more tokens</span>
          <DownChevronArrow />
        </div>
      )}
    </HoverButton>
  );
};

export default LoadMoreButton;
