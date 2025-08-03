"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import DiscordAuthButton from "~~/components/DiscordAuthButton";

const TokenProposalSchema = z.object({
  name: z.string().min(1, "Token name is required"),
  symbol: z.string().min(1, "Token symbol is required"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  imageUrl: z.string().url("Please enter a valid image URL"),
  socials: z.object({
    twitter: z.string().optional(),
    telegram: z.string().optional(),
    discord: z.string().optional(),
    website: z.string().optional(),
  }).default({}),
  launchDate: z.string().min(1, "Launch date is required"),
  airdrop: z.array(z.string()).default(["diamondHands"]),
  airdropPercentage: z.number().min(1).max(50).default(1),
});

type TokenProposalForm = z.infer<typeof TokenProposalSchema>;

const AddToken = () => {
  const [hasDiscordRole, setHasDiscordRole] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const form = useForm<TokenProposalForm>({
    resolver: zodResolver(TokenProposalSchema),
    defaultValues: {
      name: "",
      symbol: "",
      description: "",
      imageUrl: "",
      socials: {},
      launchDate: "",
      airdrop: ["diamondHands"],
      airdropPercentage: 1,
    },
  });

  const handleDiscordAuthSuccess = (hasRole: boolean) => {
    setHasDiscordRole(hasRole);
  };

  const onSubmit = async (data: TokenProposalForm) => {
    if (!hasDiscordRole) {
      alert("You need to connect Discord and have the required role to submit proposals!");
      return;
    }

    setIsSubmitting(true);
    try {
      // Here you would typically save to your database
      // For now, we'll just simulate the submission
      console.log("Token proposal submitted:", data);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSubmitSuccess(true);
      form.reset();
      
      // Reset success message after 3 seconds
      setTimeout(() => setSubmitSuccess(false), 3000);
    } catch (error) {
      console.error("Error submitting proposal:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="px-[var(--container-px)] py-[1.6rem] sm:py-[2.4rem] md:py-[3.2rem] lg:py-[4rem]min-h-screen">
      <div className="max-w-xs sm:max-w-md md:max-w-2xl lg:max-w-3xl xl:max-w-4xl mx-auto h-screen">
        {/* Header */}
        <div className="mb-[1.6rem] sm:mb-[2rem] md:mb-[2.4rem] lg:mb-[3.2rem]">
          <h1 className="text-[1.4rem] sm:text-[1.8rem] md:text-[2.4rem] lg:text-[3rem] font-bold text-white mb-[0.8rem] sm:mb-[1rem] md:mb-[1.6rem]">
            Submit Token Proposal
          </h1>
          {/* <p className="text-white/80 text-base sm:text-lg max-w-3xl">
            Propose new tokens for the community to vote on. Only users with the required Discord role can submit proposals.
          </p> */}
        </div>

        {/* Form Container */}
        <div className="bg-white/5 border border-white/10 rounded-[0.8rem] sm:rounded-[1rem] md:rounded-[1.2rem] p-[1.2rem] sm:p-[1.6rem] md:p-[2rem]">
          {/* Header with Discord Auth */}
          {/* <div className="flex items-center justify-between mb-[2.4rem]">
            <h2 className="text-[1.8rem] font-bold text-white">Token Proposal Form</h2>
            <DiscordAuthButton onAuthSuccess={handleDiscordAuthSuccess} />
          </div> */}

          {/* Success Message */}
          {submitSuccess && (
            <div className="mb-[1.2rem] sm:mb-[1.6rem] bg-green-500/10 border border-green-500/20 rounded-[0.8rem] sm:rounded-[1rem] p-[1rem] sm:p-[1.2rem]">
              <div className="flex items-center gap-[0.6rem] sm:gap-[0.8rem]">
                <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-green-500 flex items-center justify-center">
                  <svg className="w-2 h-2 sm:w-3 sm:h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <span className="text-green-400 font-medium text-xs sm:text-sm">Token proposal submitted successfully!</span>
              </div>
            </div>
          )}

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-[1.2rem] sm:space-y-[1.6rem] md:space-y-[2rem]">
            {/* Token Basic Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[1rem] sm:gap-[1.2rem] md:gap-[1.6rem]">
              <div>
                <label className="block text-white font-medium mb-[0.4rem] sm:mb-[0.6rem] text-xs sm:text-sm">Token Name *</label>
                <input
                  {...form.register("name")}    
                  className="w-full bg-white/5 border border-white/10 rounded-[0.5rem] sm:rounded-[0.6rem] px-[0.8rem] sm:px-[1rem] py-[0.6rem] sm:py-[0.8rem] text-white placeholder-white/60 text-xs sm:text-sm focus:outline-none"
                  placeholder="Enter token name"
                />
                {form.formState.errors.name && (
                  <p className="text-red-400 text-xs mt-[0.2rem] sm:mt-[0.3rem]">{form.formState.errors.name.message}</p>
                )}
              </div>

              <div>
                <label className="block text-white font-medium mb-[0.4rem] sm:mb-[0.6rem] text-xs sm:text-sm">Token Symbol *</label>
                <input
                  {...form.register("symbol")}
                  className="w-full bg-white/5 border border-white/10 rounded-[0.5rem] sm:rounded-[0.6rem] px-[0.8rem] sm:px-[1rem] py-[0.6rem] sm:py-[0.8rem] text-white placeholder-white/60 text-xs sm:text-sm focus:outline-none"
                  placeholder="Enter token symbol"
                />
                {form.formState.errors.symbol && (
                  <p className="text-red-400 text-xs mt-[0.2rem] sm:mt-[0.3rem]">{form.formState.errors.symbol.message}</p>
                )}
              </div>
            </div>

            {/* Token Image */}
            <div>
              <label className="block text-white font-medium mb-[0.4rem] sm:mb-[0.6rem] text-xs sm:text-sm">Token Logo URL *</label>
              <input
                {...form.register("imageUrl")}
                className="w-full bg-white/5 border border-white/10 rounded-[0.5rem] sm:rounded-[0.6rem] px-[0.8rem] sm:px-[1rem] py-[0.6rem] sm:py-[0.8rem] text-white placeholder-white/60 text-xs sm:text-sm focus:outline-none"
                placeholder="https://example.com/token-logo.png"
              />
              {form.formState.errors.imageUrl && (
                <p className="text-red-400 text-xs mt-[0.2rem] sm:mt-[0.3rem]">{form.formState.errors.imageUrl.message}</p>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="block text-white font-medium mb-[0.4rem] sm:mb-[0.6rem] text-xs sm:text-sm">Description *</label>
              <textarea
                {...form.register("description")}
                rows={2}
                className="w-full bg-white/5 border border-white/10 rounded-[0.5rem] sm:rounded-[0.6rem] px-[0.8rem] sm:px-[1rem] py-[0.6rem] sm:py-[0.8rem] text-white placeholder-white/60 text-xs sm:text-sm resize-none focus:outline-none"
                placeholder="Describe your token's utility, community, markets, etc. (minimum 10 characters)"
              />
              {form.formState.errors.description && (
                <p className="text-red-400 text-xs mt-[0.2rem] sm:mt-[0.3rem]">{form.formState.errors.description.message}</p>
              )}
            </div>

            {/* Launch Date */}
            {/* <div>
              <label className="block text-white font-medium mb-[0.8rem]">Expected Launch Date *</label>
              <input
                {...form.register("launchDate")}
                type="date"
                className="w-full bg-white/5 border border-white/10 rounded-[0.8rem] px-[1.2rem] py-[1rem] text-white focus:border-accent-500/50 focus:outline-none transition-all duration-200"
              />
              {form.formState.errors.launchDate && (
                <p className="text-red-400 text-sm mt-[0.4rem]">{form.formState.errors.launchDate.message}</p>
              )}
            </div> */}

            {/* Social Links */}
            <div>
              <label className="block text-white font-medium mb-[0.8rem] sm:mb-[1rem] text-xs sm:text-sm">Social Links (Optional)</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-[0.8rem] sm:gap-[1rem] md:gap-[1.2rem]">
                <div>
                  <label className="block text-white/80 text-xs mb-[0.2rem] sm:mb-[0.3rem]">Twitter/X</label>
                  <input
                    {...form.register("socials.twitter")}
                    className="w-full bg-white/5 border border-white/10 rounded-[0.5rem] sm:rounded-[0.6rem] px-[0.8rem] sm:px-[1rem] py-[0.6rem] sm:py-[0.8rem] text-white placeholder-white/60 text-xs sm:text-sm focus:outline-none"
                    placeholder="@username or URL"
                  />
                </div>

                <div>
                  <label className="block text-white/80 text-xs mb-[0.2rem] sm:mb-[0.3rem]">Telegram</label>
                  <input
                    {...form.register("socials.telegram")}
                    className="w-full bg-white/5 border border-white/10 rounded-[0.5rem] sm:rounded-[0.6rem] px-[0.8rem] sm:px-[1rem] py-[0.6rem] sm:py-[0.8rem] text-white placeholder-white/60 text-xs sm:text-sm focus:outline-none"
                    placeholder="t.me/username"
                  />
                </div>

                <div>
                  <label className="block text-white/80 text-xs mb-[0.2rem] sm:mb-[0.3rem]">Discord</label>
                  <input
                    {...form.register("socials.discord")}
                    className="w-full bg-white/5 border border-white/10 rounded-[0.5rem] sm:rounded-[0.6rem] px-[0.8rem] sm:px-[1rem] py-[0.6rem] sm:py-[0.8rem] text-white placeholder-white/60 text-xs sm:text-sm focus:outline-none"
                    placeholder="discord.gg/invite"
                  />
                </div>

                <div>
                  <label className="block text-white/80 text-xs mb-[0.2rem] sm:mb-[0.3rem]">Website</label>
                  <input
                    {...form.register("socials.website")}
                    className="w-full bg-white/5 border border-white/10 rounded-[0.5rem] sm:rounded-[0.6rem] px-[0.8rem] sm:px-[1rem] py-[0.6rem] sm:py-[0.8rem] text-white placeholder-white/60 text-xs sm:text-sm focus:outline-none"
                    placeholder="https://example.com"
                  />
                </div>
              </div>
            </div>

            {/* Airdrop Percentage Slider */}
            {/* <div className="flex flex-col gap-4 p-5 rounded-sm bg-white/5 border border-white/10">
              <div className="flex items-center justify-between">
                <label className="block text-white font-medium">Airdrop Percentage</label>
                <span className="bg-accent-500 text-primary-800 font-bold px-3 py-1 rounded-full text-[1rem]">
                  {form.watch("airdropPercentage")}%
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={50}
                step={1}
                {...form.register("airdropPercentage", { valueAsNumber: true })}
                className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider"
              />
              {form.formState.errors.airdropPercentage && (
                <p className="text-red-400 text-sm mt-[0.4rem]">{form.formState.errors.airdropPercentage.message}</p>
              )}
            </div> */}

            {/* Airdrop Communities */}
            {/* <div>
              <label className="block text-white font-medium mb-[0.8rem]">Airdrop Communities</label>
              <div className="bg-white/5 border border-white/10 rounded-[0.8rem] p-[1.2rem]">
                <p className="text-white/60 text-sm mb-[0.8rem]">
                  Default: Diamond Hands community selected
                </p>
                <div className="flex items-center gap-[0.8rem]">
                  <div className="w-4 h-4 rounded-full bg-accent-500 flex items-center justify-center">
                    <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <span className="text-white/80 text-sm">Diamond Hands Community</span>
                </div>
              </div>
              {form.formState.errors.airdrop && (
                <p className="text-red-400 text-sm mt-[0.4rem]">{form.formState.errors.airdrop.message}</p>
              )}
            </div> */}

            {/* Submit Button */}
            <div className="pt-[1rem] sm:pt-[1.2rem] md:pt-[1.6rem]">
              <button
                type="submit"
                className="w-full py-[0.8rem] sm:py-[1rem] md:py-[1.2rem] px-[1.6rem] sm:px-[2rem] md:px-[2.4rem] rounded-[0.6rem] sm:rounded-[0.8rem] font-medium text-xs sm:text-sm md:text-base bg-green-500 hover:bg-green-600 text-white transition-all duration-200 shadow-lg shadow-green-500/20"
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center gap-[0.4rem] sm:gap-[0.6rem]">
                    <div className="animate-spin rounded-full h-3 w-3 sm:h-4 sm:w-4 border-b-2 border-white"></div>
                    <span>Submitting...</span>
                  </div>
                ) : (
                  "Submit Token Proposal"
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Info Message */}
        {/* <div className="mt-[2.4rem] bg-white/5 border border-white/10 rounded-[1.2rem] p-[1.6rem]">
          <h3 className="text-accent-500 font-medium mb-[0.8rem]">How Token Proposals Work</h3>
          <p className="text-white/80 text-sm leading-relaxed">
            Submit your token proposal for community voting. Proposals with higher approval rates and more votes 
            will be considered for launch. You can only submit proposals if you have the required Discord role.
          </p>
        </div> */}
      </div>
    </div>
  );
};

export default AddToken; 