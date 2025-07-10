import React from "react";

const VolumeChange = ({ volumeChange }: { volumeChange: number }) => {
  return (
    <div className="rounded-xs bg-success-800/10 border-[1px] border-success-500/50 text-center text-success-500 px-[0.8rem] py-[0.4rem] flex-grow">
      {volumeChange}%
    </div>
  );
};

export default VolumeChange;
