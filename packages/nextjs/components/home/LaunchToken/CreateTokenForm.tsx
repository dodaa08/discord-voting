"use client";

import { FC, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { usePrivy } from "@privy-io/react-auth";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useLocalStorage } from "usehooks-ts";
import * as z from "zod";
import ConnectWalletButton from "~~/components/common/ConnectWalletButton";
import ErrorMsg from "~~/components/common/ErrorMsg";
import HoverButton from "~~/components/common/HoverButton";
import InputField from "~~/components/common/InputField";
import { MultiSelect } from "~~/components/common/MultiSelect";
import { Spinner } from "~~/components/common/Spinner";
import { fetchCommunities } from "~~/graphql/graphQlClient2";
import { useTokenCreation } from "~~/hooks/createToken";
import { usePersistForm } from "~~/hooks/utils";
import { base64ToFile, cn, getStorageValue } from "~~/lib/utils";
import { Slider } from "~~/src/components/ui/slider";
import { Switch } from "~~/src/components/ui/switch";
import { IPFSMetadata } from "~~/types/types";
import { resizeImage } from "~~/utils/imageHandler";

const FORM_DATA_KEY = "CREATE_TOKEN_FORM";
const SHOW_ADVANCED_KEY = "SHOW_ADVANCED";
const PREVIEW_KEY = "PREVIEW_KEY";

const CreateTokenSchema = z.object({
  name: z.string().nonempty({ message: "Token name is required" }),
  symbol: z.string().nonempty({ message: "Token symbol is required" }),
  description: z.string().default(""),
  airdrop: z.array(z.string()).default(["diamondHands"]),
  airdropPercentage: z.number().min(1).max(50).default(1),
  socials: z
    .object({
      twitter: z.string().optional(),
      telegram: z.string().optional(),
      discord: z.string().optional(),
      website: z.string().optional(),
    })
    .default({}),
  imageUrl: z.instanceof(File).or(z.null()), // Zod doesn't have a direct File type, so we use z.any() and handle it in the form logic.
});

const FORM_DEFAULT_VALUES = {
  name: "",
  symbol: "",
  description: "",
  airdrop: ["719c4828d04c2874e3158ced025fb9d3c7c14c1a13c8367c6218d3327f34f8bd"],
  airdropPercentage: 1,
  socials: {},
  imageUrl: null,
};

const CreateTokenForm: FC = () => {
  const { authenticated } = usePrivy();
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAdvanced, setShowAdvanced] = useLocalStorage(SHOW_ADVANCED_KEY, false);
  const [previewImage, setPreviewImage] = useLocalStorage<string | null>(PREVIEW_KEY, null);
  const router = useRouter();
  const formValues = getStorageValue<z.infer<typeof CreateTokenSchema>>(FORM_DATA_KEY, FORM_DEFAULT_VALUES);

  const form = useForm<z.infer<typeof CreateTokenSchema>>({
    resolver: zodResolver(CreateTokenSchema),
    defaultValues: {
      name: formValues.name,
      symbol: formValues.symbol,
      description: formValues.description,
      airdrop: formValues.airdrop,
      airdropPercentage: formValues.airdropPercentage,
      socials: formValues.socials,
      imageUrl: formValues.imageUrl,
    },
  });

  usePersistForm(FORM_DATA_KEY, form.watch());

  const { data: communities, isLoading: isLoadingCommunities } = useQuery({
    queryKey: ["communities"],
    queryFn: fetchCommunities,
  });

  useEffect(() => {
    const savedImage = previewImage;
    if (savedImage) {
      setPreviewImage(savedImage);

      // Infer file type from base64 string
      const mimeType = savedImage.match(/^data:(.*);base64,/)?.[1] || "image/png";
      const restoredFile = base64ToFile(savedImage, "restored-image.png", mimeType);

      form.setValue("imageUrl", restoredFile);
    }
  }, [form, previewImage, setPreviewImage]);

  const { createToken } = useTokenCreation({
    onSuccess: () => {
      console.log("%cSuccessfully Created a Token");
      localStorage.removeItem(FORM_DATA_KEY);
      setPreviewImage(null);
      form.reset(FORM_DEFAULT_VALUES);
    },
    onError: error => {
      setError(error?.message || "An error occurred during token creation.");
      console.log("Failed to create a Token", error);
    },
  });

  const onSubmit = async (data: IPFSMetadata & { airdrop: string[]; airdropPercentage: number }) => {
    setIsUploading(true);
    setError(null);

    try {
      const token = await createToken({
        name: data.name,
        symbol: data.symbol,
        description: data.description,
        socials: data.socials,
        airdrop: data.airdrop,
        airdropPercentage: data.airdropPercentage,
        tokenLogo: data.imageUrl, // Assuming imageUrl is the File object
        initialBuyAmount: 0, // Add this to your form schema if not already present
      });

      router.push(`/coin/${token?.deployedTokenAddress}`);
    } catch (error) {
      // Error handling is done in the hook via onError callback
      console.error("Error creating token:", error);
      setIsUploading(false);
    }
  };

  return (
    <section className="px-[var(--container-px)] py-[calc(var(--container-py)*2)]">
      <div className="md:w-[48.4rem] w-full pt-[3.2rem] p-[1.2rem] md:p-[2rem]  bg-white/5 border border-white/10 rounded-xl">
        <h2 className="text-center mb-[3.2rem] text-[1.6rem] md:text-[2rem] font-bold leading-tight">
          Launch your cult token
        </h2>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4 md:gap-6">
            {error && <ErrorMsg errorText={error} errorType="Submission" />}

            <div className="flex flex-col">
              <div className="grid grid-cols-1 md:grid-cols-[55%_1fr] gap-[1.6rem] ">
                <div className="space-y-[1.6rem] w-full">
                  <FormField
                    name="name"
                    render={({ field }) => (
                      <FormItem className="transition-all duration-200 flex flex-col space-y-[0.4rem]">
                        <FormLabel>Token Name</FormLabel>
                        <FormControl>
                          <InputField required placeholder="Enter token name" {...field} />
                        </FormControl>
                        <FormMessage className="text-danger-500 !text-[1.2rem] " />
                      </FormItem>
                    )}
                  />

                  <FormField
                    name="symbol"
                    render={({ field }) => (
                      <FormItem className="transition-all duration-200 space-y-[0.4rem]">
                        <FormLabel>Token Symbol</FormLabel>
                        <FormControl>
                          <InputField
                            required
                            placeholder="Enter token symbol"
                            className="input-field text-white"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage className="text-danger-500 !text-[1.2rem] " />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  name="imageUrl"
                  render={({ field }) => (
                    <FormItem className="flex flex-col w-full space-y-[0.4rem]">
                      <FormLabel>Token Logo</FormLabel>
                      <FormControl>
                        <div className="flex flex-col w-full h-full justify-between md:gap-2">
                          <div
                            className={cn(
                              "relative border border-dashed rounded-sm flex flex-col items-center justify-center h-full transition-all duration-300 w-full p-[0.8rem] border-white/10 bg-white/5",
                              previewImage && "border-accent-500/80 ",
                            )}
                          >
                            {previewImage ? (
                              <div className="relative h-full w-fit ">
                                <img
                                  src={previewImage}
                                  alt="Token logo preview"
                                  className=" rounded-sm w-full max-h-[8.8rem]"
                                />
                                <button
                                  type="button"
                                  className="absolute top-1 right-1 bg-danger-500/70 hover:bg-danger-500 transition-colors  text-white rounded-full w-8 h-8 flex items-center justify-center text-sm z-50"
                                  onClick={() => {
                                    field.onChange(null);
                                    setPreviewImage(null);
                                  }}
                                >
                                  ✕
                                </button>
                              </div>
                            ) : (
                              <>
                                <div className="w-12 h-12 mb-2 rounded-full bg-white/5 flex items-center justify-center">
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="w-6 h-6 text-accent-500"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                                    />
                                  </svg>
                                </div>
                                <p className="text-[0.8rem] md:text-[1rem] text-white/80 text-center">
                                  Drag and drop or click to upload{" "}
                                </p>
                              </>
                            )}
                            <InputField
                              type="file"
                              className="absolute inset-0 opacity-0 cursor-pointer p-0"
                              onChange={async e => {
                                const file = e.target.files?.[0];
                                if (!file) {
                                  // User cleared the file input
                                  field.onChange(null);
                                  setPreviewImage(null);
                                  return;
                                }
                                // 1) Validate file type
                                if (!file.type.startsWith("image/")) {
                                  setError("Please upload a valid image file");
                                  return;
                                }
                                try {
                                  // 2) Resize the image
                                  const resizedFile = await resizeImage(file);

                                  // 3) Check final size
                                  if (resizedFile.size > 1024 * 1024) {
                                    setError("Resized image is still larger than 1MB");
                                  } else {
                                    // 4) If OK, attach to form and show preview
                                    field.onChange(resizedFile);
                                    const reader = new FileReader();
                                    reader.onload = e => {
                                      setPreviewImage(e.target?.result as string);
                                    };
                                    reader.readAsDataURL(resizedFile);
                                  }
                                } catch (err) {
                                  setError(`${err}: Error processing image`);
                                }
                              }}
                            />
                          </div>
                          <p className="text-[0.8rem] md:text-[1rem] text-white/80 mt-2 flex-col flex">
                            <span>Maximum size: 1MB</span>
                            <span>( recommended size: 70 × 70 pixels )</span>
                          </p>
                        </div>
                      </FormControl>
                      <FormMessage className="text-danger-500 !text-[1.2rem] " />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Advanced Options Toggle */}
            <div className="flex items-center space-x-2 mb-2 px-[0.8rem] md:px-[1.4rem] py-[0.8rem]  bg-white/5 border border-white/10 transition-colors cursor-pointer rounded-sm">
              <Switch
                className="w-full flex justify-between"
                id="advanced-options"
                checked={showAdvanced}
                onCheckedChange={setShowAdvanced}
              />
              <label
                htmlFor="advanced-options"
                className={cn(
                  "cursor-pointer font-medium text-white/80 flex items-center justify-between w-full",
                  showAdvanced && "text-white",
                )}
                onClick={e => {
                  e.preventDefault();
                  setShowAdvanced(!showAdvanced);
                }}
              >
                Advanced Options
                <span>{showAdvanced ? "▼" : "▶"}</span>
              </label>
            </div>

            <div className={cn("space-y-8 animate-fadeIn hidden", showAdvanced && "block")}>
              <FormField
                name="description"
                render={({ field }) => (
                  <FormItem className="flex flex-col gap-1 transition-all duration-200 space-y-[0.4rem]">
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <textarea
                        rows={4}
                        className="resize-none  bg-white/5 text-white border-white/10 border rounded-sm px-[1.4rem] py-[0.8rem] w-full text-[1rem] md:text-[1.4rem] focus:ring-1 placeholder:text-white/80 focus:ring-accent-500/80 focus:outline-none transition-all duration-200"
                        placeholder="Add a description for your token (markets, utility, community, etc.)"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="text-danger-500 !text-[1.2rem] " />
                  </FormItem>
                )}
              />

              <div className="space-y-[0.8rem]">
                <FormLabel>Social Links</FormLabel>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    name="socials.twitter"
                    render={({ field }) => (
                      <FormItem className="transition-all duration-200 space-y-[0.4rem]">
                        <FormLabel className="text-white/80 text-[1rem]">Twitter/X</FormLabel>
                        <FormControl>
                          <InputField placeholder="@username or URL" {...field} />
                        </FormControl>
                        <FormMessage className="text-danger-500 !text-[1.2rem] " />
                      </FormItem>
                    )}
                  />

                  <FormField
                    name="socials.telegram"
                    render={({ field }) => (
                      <FormItem className="transition-all duration-200 space-y-[0.4rem]">
                        <FormLabel className="text-white/80 text-[1rem]">Telegram</FormLabel>
                        <FormControl>
                          <InputField placeholder="t.me/username" {...field} />
                        </FormControl>
                        <FormMessage className="text-danger-500 !text-[1.2rem] " />
                      </FormItem>
                    )}
                  />

                  <FormField
                    name="socials.discord"
                    render={({ field }) => (
                      <FormItem className="transition-all duration-200 space-y-[0.4rem]">
                        <FormLabel className="text-white/80 text-[1rem]">Discord</FormLabel>
                        <FormControl>
                          <InputField placeholder="discord.gg/invite" {...field} />
                        </FormControl>
                        <FormMessage className="text-danger-500 !text-[1.2rem] " />
                      </FormItem>
                    )}
                  />

                  <FormField
                    name="socials.website"
                    render={({ field }) => (
                      <FormItem className="transition-all duration-200 space-y-[0.4rem]">
                        <FormLabel className="text-white/80 text-[1rem]">Website</FormLabel>
                        <FormControl>
                          <InputField placeholder="https://example.com" {...field} />
                        </FormControl>
                        <FormMessage className="text-danger-500 !text-[1.2rem] " />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Airdrop Percentage Slider */}
              <FormField
                name="airdropPercentage"
                render={({ field }) => (
                  <FormItem className="flex flex-col gap-4 p-5 rounded-sm bg-white/5 border border-white/10">
                    <div className="flex items-center justify-between">
                      <FormLabel>Airdrop Percentage</FormLabel>
                      <span className="bg-accent-500 text-primary-800 font-bold px-2 md:px-3 md:py-1 rounded-full text-[0.8rem] md:text-[1rem] ">
                        {field.value}%
                      </span>
                    </div>
                    <FormControl>
                      <Slider
                        min={1}
                        max={50}
                        step={1}
                        value={[field.value]}
                        onValueChange={values => field.onChange(values[0])}
                        className="w-full"
                      />
                    </FormControl>
                    <FormMessage className="text-danger-500 !text-[1.2rem] " />
                  </FormItem>
                )}
              />

              <FormField
                name="airdrop"
                render={({ field }) => (
                  <FormItem className="flex flex-col space-y-[0.4rem]">
                    <FormLabel>Airdrop Communities</FormLabel>
                    <FormControl>
                      {isLoadingCommunities ? (
                        <div className="flex items-center justify-center p-4 bg-white/5 border border-white/10 rounded-sm">
                          <Spinner />
                        </div>
                      ) : (
                        <MultiSelect
                          initialValue={FORM_DEFAULT_VALUES.airdrop}
                          defaultValue={formValues.airdrop}
                          options={
                            communities
                              ? communities.map(community => ({
                                  value: community.merkle_root,
                                  label: community.name,
                                  image: community.img_url,
                                  members: community.holder_count,
                                  score: community.community_score,
                                }))
                              : []
                          }
                          onValueChange={field.onChange}
                          placeholder="Select Communities"
                          animation={2}
                          maxCount={10}
                        />
                      )}
                    </FormControl>
                    <FormMessage className="text-danger-500 !text-[1.2rem] " />
                  </FormItem>
                )}
              />
            </div>

            <div className="bg-white/5 border border-white/10 p-3 md:p-4 rounded-sm ">
              <p className="text-[0.8rem] md:text-[1.2rem] text-white/80 italic">
                All tokens have mandatory 5% airdrop to probabilistically selected diamond hands. Or creator can choose
                existing communities.
              </p>
            </div>

            {authenticated ? (
              <HoverButton
                type="submit"
                className="bg-accent-500 text-primary-800 hover:bg-accent-600 font-mono uppercase font-medium py-3 px-6  disabled:opacity-70 disabled:cursor-not-allowed transition-all duration-300 disabled:pointer-events-none scramble text-[1.4rem] w-full"
                disabled={isUploading}
              >
                {isUploading ? (
                  <div className="flex items-center justify-center gap-[0.8rem]">
                    <span>Creating Token</span>
                    <Spinner />
                  </div>
                ) : (
                  <span>Create Token</span>
                )}
              </HoverButton>
            ) : (
              <ConnectWalletButton type="button" className="bg-accent-500 text-primary-800 hover:bg-accent-600 w-full">
                Connect wallet to launch a token
              </ConnectWalletButton>
            )}
          </form>
        </Form>
      </div>
    </section>
  );
};

export default CreateTokenForm;
