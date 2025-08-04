"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { notification } from "~~/utils/scaffold-eth/notification";

const Addtoken = () => {
  const [isChecking, setIsChecking] = useState(false);
  const router = useRouter();

  const handleAddTokenClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    
    if (isChecking) return;
    
    setIsChecking(true);
    
    try {
      // Check Discord authentication status
      const response = await fetch('/api/auth/discord/status');
      
      if (response.ok) {
        const data = await response.json();
        
        if (data.authenticated && data.user) {
          // User is authenticated, redirect to add token page
          router.push('/add-token');
        } else {
          // User is not authenticated, show toast notification
          notification.error("Please connect your Discord account first to add a token proposal!");
        }
      } else {
        notification.error("Failed to check authentication status. Please try again.");
      }
    } catch (error) {
      console.error('Error checking authentication:', error);
      notification.error("An error occurred. Please try again.");
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <>
      <button 
        onClick={handleAddTokenClick}
        disabled={isChecking}
        className="flex items-center gap-2 text-lg border-2 py-3 px-6 rounded-xl bg-gradient-to-br from-red-400/20 to-red-200/20 border-red-400 text-red-400 shadow-lg shadow-red-500/20 hover:from-red-400/30 hover:to-red-200/30 hover:shadow-red-500/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
        {isChecking ? "Checking..." : "Add Token"}
      </button>
    </>
  );
};

export default Addtoken;