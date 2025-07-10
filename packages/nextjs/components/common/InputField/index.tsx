"use client";

import React from "react";
import { cn } from "~~/lib/utils";

interface InputFieldProps {
  placeholder?: string;
  value?: string;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
  type?: string;
  icon?: boolean;
  required?: boolean;
}

const InputField: React.FC<InputFieldProps> = ({
  placeholder = "Enter text...",
  value,
  onChange,
  className,
  type = "text",
  required,
  ...props
}) => {
  return (
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className={cn(
        "rounded-sm border border-white/10 bg-white/5 font-medium text-[1rem] md:text-[1.4rem] placeholder:text-white/60 py-[0.8rem] pl-[1.4rem] w-full focus:outline-none focus:ring-1 focus:ring-accent-500",
        className,
      )}
      required={required}
      {...props}
    />
  );
};

export default InputField;
