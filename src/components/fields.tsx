"use client";

import { useId, type ComponentProps } from "react";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { segment } from "@/components/ui/segmented";
import { cn } from "@/lib/utils";

type Base = { label: string; value: string; onValue: (value: string) => void; hint?: string; className?: string };

export function TextField({ label, value, onValue, hint, className, ...props }: Base & Omit<ComponentProps<"input">, "value" | "onChange" | "id">) {
  const id = useId();
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} max={props.type === "date" ? "9999-12-31" : undefined} maxLength={120} autoComplete="off" value={value} onChange={(e) => onValue(e.target.value)} aria-describedby={hint ? `${id}-hint` : undefined} {...props} />
      {hint && <p id={`${id}-hint`} className="text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function TextAreaField({ label, value, onValue, hint, className, ...props }: Base & Omit<ComponentProps<"textarea">, "value" | "onChange" | "id">) {
  const id = useId();
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <Label htmlFor={id}>{label}</Label>
      <Textarea id={id} maxLength={1000} value={value} onChange={(e) => onValue(e.target.value)} aria-describedby={hint ? `${id}-hint` : undefined} {...props} />
      {hint && <p id={`${id}-hint`} className="text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}

/** Chọn một trong vài phương án ngắn. */
export function ChoiceField<T extends string>({ label, value, options, onValue }: { label: string; value: T; options: Record<T, string>; onValue: (value: T) => void }) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 text-sm font-medium">{label}</legend>
      <div className="flex rounded-full glass-track p-1">
        {(Object.keys(options) as T[]).map((key) => (
          <label key={key} className={`${segment} relative flex-1 cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring`}>
            <input type="radio" name={name} checked={value === key} onChange={() => onValue(key)} className="sr-only" />
            {options[key]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
