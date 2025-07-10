"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import HoverButton from "./HoverButton";
import { Spinner } from "./Spinner";
import { zodResolver } from "@hookform/resolvers/zod";
import { usePrivy } from "@privy-io/react-auth";
import { useForm } from "react-hook-form";
import { z } from "zod";
import InputField from "~~/components/common/InputField";
import { BASE_URL } from "~~/constants";
import { createAccount } from "~~/graphql/graphQlClient2";
import { RightArrow } from "~~/icons/actions";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "~~/src/components/ui/form";

const formSchema = z.object({
  referralCode: z.string().min(1, "Referral code is required"),
});

const ReferralForm = () => {
  const { user, ready } = usePrivy();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);

  if (!ready || !user) return null;

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user?.wallet) return;
    try {
      setIsLoading(true);
      await createAccount({
        referral_code: values.referralCode,
        user_id: user?.wallet.address || "",
      });

      const query = searchParams.get("from");
      if (query) {
        router.push(`${BASE_URL}/${query}`);
      } else if (pathname === "/auth") {
        router.push("/");
      } else {
        router.push(pathname);
      }
    } catch (error) {
      let errorMsg = "";
      if (typeof error === "string") {
        errorMsg = error;
      } else if (error instanceof Error) {
        errorMsg = error.message;
      }
      form.setError("referralCode", {
        type: "server",
        message: errorMsg,
      });
      setIsLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form className="space-y-[0.8rem]" onSubmit={form.handleSubmit(onSubmit)}>
        <FormField
          control={form.control}
          name="referralCode"
          render={({ field }) => (
            <FormItem className="space-y-[0.8rem]">
              <FormLabel className="sr-only">Referral Code</FormLabel>
              <div className="flex items-stretch gap-[0.8rem]">
                <FormControl>
                  <InputField className="w-full" required placeholder="Referral Code" {...field} />
                </FormControl>
                <HoverButton disabled={isLoading} type="submit">
                  <div className="flex items-center gap-[0.8rem]">
                    {isLoading ? (
                      <div className="flex items-center gap-[0.8rem]">
                        Submitting
                        <Spinner />
                      </div>
                    ) : (
                      <>
                        <span>Submit</span>
                        <RightArrow />
                      </>
                    )}
                  </div>
                </HoverButton>
              </div>
              <FormDescription className="text-[1.2rem]">
                Please enter your referral code to have access to our platform
              </FormDescription>
              <FormMessage className="text-[1.2rem] text-danger-500">
                {form.formState.errors?.referralCode?.message}
              </FormMessage>
            </FormItem>
          )}
        />
      </form>
    </Form>
  );
};

export default ReferralForm;
