"use client";

import React from "react";
import { AlertTriangle, TrendingDown, Users, Award } from "lucide-react";
import { Dialog, DialogContent, DialogTrigger } from "~~/components/common/Dialog";
import HoverButton from "~~/components/common/HoverButton";

interface SellWarningDialogProps {
  onConfirmSell: () => void;
  children: React.ReactNode;
  isLoading?: boolean;
}

const SellWarningDialog: React.FC<SellWarningDialogProps> = ({ onConfirmSell, children, isLoading }) => {
  const [isOpen, setIsOpen] = React.useState(false);

  const handleConfirmSell = () => {
    setIsOpen(false);
    onConfirmSell();
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="bg-primary-300 w-[90vw] rounded-sm sm:w-full sm:max-w-2xl border-white/20 border">
        <h3 className="text-[1.8rem] font-bold">Selling Warning</h3>
        <div className="space-y-6">

          <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-orange-400 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-orange-300 mb-2">Reputation Impact</h4>
                <p className="text-sm text-white/80 mb-4">
                  Selling tokens will negatively impact your reputation score and diamond hands status.
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Users className="w-4 h-4 text-blue-400" />
                      <span className="text-sm font-medium text-blue-300">Community</span>
                    </div>
                    <p className="text-xs text-white/70">Your standing may be affected</p>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Award className="w-4 h-4 text-purple-400" />
                      <span className="text-sm font-medium text-purple-300">Benefits</span>
                    </div>
                    <p className="text-xs text-white/70">Pre-buy access may be limited</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white/5 rounded-lg p-4">
            <p className="text-sm text-white/80 text-center">
              <span className="font-medium text-white">Remember:</span> Diamond hands are rewarded with exclusive access to pre-buy phases and higher reputation scores.
            </p>
          </div>

          <div className="flex gap-4">
            <button
              onClick={() => setIsOpen(false)}
              className="flex-1 px-4 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors font-medium"
            >
              Cancel
            </button>
            <HoverButton
              className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-medium"
              handleOnClick={handleConfirmSell}
              disabled={isLoading}
            >
              {isLoading ? "Processing..." : "Sell Anyway"}
            </HoverButton>
          </div>

          <p className="text-sm text-white/60 text-center">
            You can still sell, but consider the long-term benefits of holding
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SellWarningDialog;