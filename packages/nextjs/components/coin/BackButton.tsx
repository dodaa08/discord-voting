"use client";

import { useRouter } from "next/navigation";
import { LeftChevronArrow } from "~~/icons/actions";

const BackButton = () => {
  const router = useRouter();

  const handleClick = () => {
    router.back();
  };

  return (
    <button className="flex items-center hover:underline" onClick={handleClick}>
      <LeftChevronArrow />
      <p className="text-base font-bold">Back</p>
    </button>
  );
};

export default BackButton;
