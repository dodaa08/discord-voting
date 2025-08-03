"use client";

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';

interface DiscordAuthButtonProps {
  onAuthSuccess?: (hasRole: boolean) => void;
}

const DiscordAuthButton: React.FC<DiscordAuthButtonProps> = ({ onAuthSuccess }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [hasRole, setHasRole] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const searchParams = useSearchParams();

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
      className="text-xl border-2 py-2 px-5 rounded-xl bg-gradient-to-br from-green-400/20 to-green-200/20 border-green-400 text-green-400 shadow-lg shadow-green-500/20 hover:from-green-400/30 hover:to-green-200/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isLoading ? 'Connecting...' : 'Connect Discord'}
    </button>
  );
};

export default DiscordAuthButton; 