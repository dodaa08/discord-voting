// src/components/multi-select.tsx
import * as React from "react";
import Image from "next/image";
import { type VariantProps, cva } from "class-variance-authority";
import { CheckIcon, ChevronDown, Gem, UserRound, XCircle, XIcon } from "lucide-react";
import toast from "react-hot-toast";
import { addSuffix, cn } from "~~/lib/utils";
import { Badge } from "~~/src/components/ui/badge";
import { Button } from "~~/src/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "~~/src/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "~~/src/components/ui/popover";
import { Separator } from "~~/src/components/ui/separator";

/**
 * Variants for the multi-select component to handle different styles.
 * Uses class-variance-authority (cva) to define different styles based on "variant" prop.
 */
const multiSelectVariants = cva({
  variants: {
    variant: {
      default: "border-foreground/10 text-foreground bg-card hover:bg-card/80",
      secondary: "border-foreground/10 bg-secondary text-secondary-foreground hover:bg-secondary/80",
      destructive: "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80",
      inverted: "inverted",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

/**
 * Props for MultiSelect component
 */
interface MultiSelectProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof multiSelectVariants> {
  /**
   * An array of option objects to be displayed in the multi-select component.
   * Each option object has a label, value, and an optional icon.
   */
  options: {
    /** The text to display for the option. */
    label: string;
    /** The unique value associated with the option. */
    value: string;
    /** Optional icon component to display alongside the option. */
    icon?: React.ComponentType<{ className?: string }>;
    members?: number;
    image?: string;
    score: number;
  }[];

  /**
   * Callback function triggered when the selected values change.
   * Receives an array of the new selected values.
   */
  onValueChange: (value: string[]) => void;

  initialValue: string[];
  /** The default selected values when the component mounts. */
  defaultValue: string[];

  /**
   * Placeholder text to be displayed when no values are selected.
   * Optional, defaults to "Select options".
   */
  placeholder?: string;

  /**
   * Animation duration in seconds for the visual effects (e.g., bouncing badges).
   * Optional, defaults to 0 (no animation).
   */
  animation?: number;

  /**
   * Maximum number of items to display. Extra selected items will be summarized.
   * Optional, defaults to 3.
   */
  maxCount?: number;

  /**
   * The modality of the popover. When set to true, interaction with outside elements
   * will be disabled and only popover content will be visible to screen readers.
   * Optional, defaults to false.
   */
  modalPopover?: boolean;

  /**
   * If true, renders the multi-select component as a child of another component.
   * Optional, defaults to false.
   */
  asChild?: boolean;

  /**
   * Additional class names to apply custom styles to the multi-select component.
   * Optional, can be used to add custom styles.
   */
  className?: string;
}

export const MultiSelect = React.forwardRef<HTMLButtonElement, MultiSelectProps>(
  (
    {
      initialValue,
      defaultValue,
      options,
      onValueChange,
      placeholder = "Select options",
      animation = 0,
      maxCount = 3,
      modalPopover = false,
      className,
      ...props
    },
    ref,
  ) => {
    const [selectedValues, setSelectedValues] = React.useState(defaultValue);

    const [isPopoverOpen, setIsPopoverOpen] = React.useState(false);
    const [isAnimating, setIsAnimating] = React.useState(false);

    React.useEffect(() => {
      if (selectedValues.length === 0) {
        console.log(initialValue);
        setSelectedValues(initialValue);
        onValueChange(initialValue);
        toast.error(
          "At least one option must be selected. ‘diamondHandList’ cannot be removed unless another option is selected",
        );
      }
    }, [selectedValues, defaultValue, onValueChange, initialValue]);

    const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "Enter") {
        setIsPopoverOpen(true);
      } else if (event.key === "Backspace" && !event.currentTarget.value) {
        const newSelectedValues = [...selectedValues];
        newSelectedValues.pop();
        setSelectedValues(newSelectedValues);
        onValueChange(newSelectedValues);
      }
    };

    const toggleOption = (option: string) => {
      const newSelectedValues = selectedValues.includes(option)
        ? selectedValues.filter(value => value !== option)
        : [...selectedValues, option];
      setSelectedValues(newSelectedValues);
      onValueChange(newSelectedValues);
    };

    const handleClear = () => {
      setSelectedValues([]);
      onValueChange([]);
    };

    const handleTogglePopover = () => {
      setIsPopoverOpen(prev => !prev);
    };

    const toggleAll = () => {
      if (selectedValues.length === options.length) {
        handleClear();
      } else {
        const allValues = options.map(option => option.value);
        setSelectedValues(allValues);
        onValueChange(allValues);
      }
    };

    return (
      <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen} modal={modalPopover}>
        <PopoverTrigger asChild>
          <Button
            ref={ref}
            {...props}
            onClick={handleTogglePopover}
            className={cn(
              "flex w-full pl-[1.4rem] py-[0.8rem] rounded-sm border min-h-10 h-auto items-center justify-between [&_svg]:pointer-events-auto border-white/10 bg-white/5 text-[1rem] md:text-[1.4rem] relative z-0",
              className,
            )}
          >
            {selectedValues.length > 0 ? (
              <div className="flex justify-between items-center w-full">
                <div className="flex flex-wrap items-center gap-1">
                  {selectedValues.slice(0, maxCount).map(value => {
                    const option = options.find(o => o.value === value);
                    return (
                      <div
                        key={value}
                        className={cn(
                          "flex gap-[2px] p-[0.4rem] px-[0.8rem] items-center bg-primary-400 border border-white/10 rounded-xs text-[0.8rem] md:text-[1rem]",
                        )}
                        style={{ animationDuration: `${animation}s` }}
                      >
                        {/* {IconComponent && <IconComponent className="h-4 w-4 mr-2" />} */}
                        {option?.image && (
                          <Image
                            height={16}
                            width={16}
                            src={option.image}
                            alt={option.label}
                            className="h-4 w-4 mr-2 rounded-full"
                          />
                        )}
                        {option?.label}
                        <XCircle
                          className="ml-2 h-4 w-4 cursor-pointer"
                          onClick={event => {
                            event.stopPropagation();
                            toggleOption(value);
                          }}
                        />
                      </div>
                    );
                  })}
                  {selectedValues.length > maxCount && (
                    <div
                      className={cn(
                        "bg-transparent text-foreground border-foreground/1 ",
                        isAnimating ? "animate-bounce" : "",
                      )}
                      style={{ animationDuration: `${animation}s` }}
                    >
                      {`+ ${selectedValues.length - maxCount} more`}
                      <XCircle
                        className="ml-2 h-4 w-4 cursor-pointer"
                        onClick={event => {
                          event.stopPropagation();
                          handleClear();
                        }}
                      />
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <div className="rounded-full border border-white/10 p-[4px] bg-primary-400">
                    <XIcon
                      className="h-4 w-4  cursor-pointer text-muted-foreground"
                      onClick={event => {
                        event.stopPropagation();
                        handleClear();
                      }}
                    />
                  </div>
                  <Separator orientation="vertical" className="flex min-h-6 h-full" />
                  <ChevronDown className="h-4 mx-2 cursor-pointer text-muted-foreground" />
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between w-full mx-auto ">
                <span className=" text-white/60">{placeholder}</span>
                <ChevronDown className="h-4 cursor-pointer text-muted-foreground mx-2" />
              </div>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          style={
            {
              backgroundColor: "hsl(var(--color-primary-300))",
              width: "var(--radix-popover-trigger-width)",
            } as React.CSSProperties
          }
          className="w-full p-0 rounded-sm"
          align="center"
          onEscapeKeyDown={() => setIsPopoverOpen(false)}
        >
          <Command className="w-full">
            <CommandInput
              className="border-white/10 text-[1rem] md:text-[1.4rem] placeholder:text-white/60  py-[0.8rem] h-auto"
              placeholder="Search..."
              onKeyDown={handleInputKeyDown}
            />
            <CommandList>
              <CommandEmpty>No results found.</CommandEmpty>
              <CommandGroup className="px-[1.4rem] py-[0.8rem] max-h-[12.8rem] overflow-y-scroll">
                {options.map(option => {
                  const isSelected = selectedValues.includes(option.value);
                  return (
                    <CommandItem
                      key={option.value}
                      onSelect={() => toggleOption(option.value)}
                      className="cursor-pointer text-[1rem] md:text-[1.4rem] flex items-center justify-between"
                    >
                      <div className="flex items-center gap-[0.8rem]">
                        <div
                          className={cn(
                            "flex h-[1.2rem] w-[1.2rem] items-center justify-center rounded-xs border border-primary",
                            isSelected ? "bg-white " : "opacity-50 [&_svg]:invisible",
                          )}
                        >
                          <CheckIcon className={cn("h-4 w-4", isSelected ? "text-primary-800" : "hidden")} />
                        </div>
                        {option.image && (
                          <img src={option.image} alt={option.label} className="w-[2.4rem] h-[2.4rem] rounded-full" />
                        )}
                        {option.icon && <option.icon className="mr-2 h-4 w-4 text-muted-foreground" />}

                        <span>{option.label}</span>
                      </div>
                      <div className="flex items-center gap-[0.8rem] text-white/80">
                        <span className="text-[1.2rem] flex items-center gap-[0.4rem]">
                          <CommunityScore value={option.score} />
                        </span>
                        <span className="text-[1.2rem] flex items-center gap-[0.4rem]">
                          <UserRound />
                          <span>{option.members && addSuffix(option.members)}</span>
                        </span>
                      </div>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup className="border-t border-white/10">
                <div className="flex items-center justify-between">
                  {selectedValues.length > 0 && (
                    <>
                      <CommandItem
                        onSelect={handleClear}
                        className="flex-1 py-[0.8rem]  justify-center cursor-pointer font-mono font-medium uppercase"
                      >
                        Clear
                      </CommandItem>
                      <Separator orientation="vertical" className="flex min-h-6 h-full w-[1px] bg-white/10" />
                    </>
                  )}
                  <CommandItem
                    onSelect={() => setIsPopoverOpen(false)}
                    className="flex-1 justify-center cursor-pointer max-w-full font-mono font-medium uppercase py-[0.8rem] "
                  >
                    Close
                  </CommandItem>
                </div>
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
        {/* {animation > 0 && selectedValues.length > 0 && (
          <WandSparkles
            className={cn(
              "cursor-pointer my-2 text-foreground bg-background w-3 h-3",
              isAnimating ? "" : "text-muted-foreground",
            )}
            onClick={() => setIsAnimating(!isAnimating)}
          />
        )} */}
      </Popover>
    );
  },
);

function CommunityScore({ value }: { value: number }) {
  let colorClass = "";
  if (value < 25) colorClass = "danger-500";
  else if (value < 50) colorClass = "warning-500";
  else if (value < 75) colorClass = "blue-500";
  else colorClass = "success-500";
  return (
    <span className={`text-[1.2rem] flex items-center gap-[0.4rem] text-${colorClass}`}>
      <Gem className={`fill-${colorClass}`} />
      <span>{value}</span>
    </span>
  );
}

MultiSelect.displayName = "MultiSelect";
