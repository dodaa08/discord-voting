"use client";

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { usePrivy } from '@privy-io/react-auth';
import { notification } from "~~/utils/scaffold-eth/notification";

interface DiscordAuthButtonProps {
  onAuthSuccess?: (hasRole: boolean) => void;
}

const DiscordAuthButton: React.FC<DiscordAuthButtonProps> = ({ onAuthSuccess }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [hasRole, setHasRole] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const searchParams = useSearchParams();
  const { ready, authenticated } = usePrivy();

  useEffect(() => {
    // Check for auth success/error from URL params
    const success = searchParams.get('success');
    const error = searchParams.get('error');

    console.log('DiscordAuthButton: URL params:', { success, error });

    if (success === 'discord_connected') {
      console.log('DiscordAuthButton: Success detected, checking auth status...');
      // Check cookie for auth status
      checkAuthStatus();
      // Force a small delay then check again to ensure cookie is set
      setTimeout(() => {
        console.log('DiscordAuthButton: Re-checking auth status after delay...');
        checkAuthStatus();
      }, 500);
    }

    if (error) {
      console.error('Discord OAuth error:', error);
    }
  }, [searchParams]);

  // Check auth status on component mount
  useEffect(() => {
    console.log('DiscordAuthButton: Component mounted, checking auth status...');
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      console.log('DiscordAuthButton: Checking auth status...');
      const response = await fetch('/api/auth/discord/status');
      if (response.ok) {
        const data = await response.json();
        console.log('DiscordAuthButton: Auth status response:', data);
        setIsAuthenticated(data.authenticated);
        setHasRole(data.hasRole);
        onAuthSuccess?.(data.hasRole);
      } else {
        console.error('DiscordAuthButton: Auth status check failed:', response.status);
      }
    } catch (error) {
      console.error('DiscordAuthButton: Failed to check auth status:', error);
    }
  };

  const handleDiscordAuth = async () => {
    // Check if wallet is connected first
    if (!ready || !authenticated) {
      notification.error("Please connect your wallet first before connecting Discord!");
      return;
    }

    setIsLoading(true);
    try {
      window.location.href = '/api/auth/discord';
    } catch (error) {
      console.error('Discord auth failed:', error);
      setIsLoading(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      const response = await fetch('/api/auth/discord/logout', { method: 'POST' });
      if (response.ok) {
        setIsAuthenticated(false);
        setHasRole(false);
        onAuthSuccess?.(false);
        // Force a page refresh to clear any cached state
        window.location.reload();
      } else {
        console.error('Logout failed:', await response.text());
      }
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  if (isAuthenticated) {
    return (
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${hasRole ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="text-sm text-white/80">
            {hasRole ? 'Discord Connected' : 'No Required Role'}
          </span>
        </div>
        <button
          onClick={handleDisconnect}
          className="text-sm border border-white/20 text-white/60 hover:text-white hover:border-white/40 px-3 py-1 rounded-lg transition-all duration-200"
        >
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={handleDiscordAuth}
      disabled={isLoading}
      className="flex items-center gap-2 text-lg border-2 py-3 px-6 rounded-xl bg-gradient-to-br from-green-400/20 to-green-200/20 border-green-400 text-green-400 shadow-lg shadow-green-500/20 hover:from-green-400/30 hover:to-green-200/30 hover:shadow-green-500/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
    >
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515a.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0a12.64 12.64 0 0 0-.617-1.25a.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057a19.9 19.9 0 0 0 5.993 3.03a.078.078 0 0 0 .084-.028a14.09 14.09 0 0 0 1.226-1.994a.076.076 0 0 0-.041-.106a13.107 13.107 0 0 1-1.872-.892a.077.077 0 0 1-.008-.128a10.2 10.2 0 0 0 .372-.292a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127a12.299 12.299 0 0 1-1.873.892a.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028a19.839 19.839 0 0 0 6.002-3.03a.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.956-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.955-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.946 2.418-2.157 2.418z"/>
      </svg>
      {isLoading ? 'Connecting...' : 'Connect Discord'}
    </button>
  );
};

export default DiscordAuthButton; 