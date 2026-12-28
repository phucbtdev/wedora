"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { sendContact, type ContactState } from "./actions";
import type { ContactField } from "./schema";

const initial: ContactState = { values: { name: "", reply: "", message: "" }, errors: {}, message: "" };

export function ContactForm() {
  const [state, action, pending] = useActionState(sendContact, initial);

  const field = (name: ContactField) => ({
    id: `contact-${name}`,
    name,
    defaultValue: state.values[name],
    "aria-invalid": state.errors[name] ? true : undefined,
    "aria-describedby": state.errors[name] ? `contact-${name}-error` : undefined,
  });
  const error = (name: ContactField) =>
    state.errors[name] && (
      <p id={`contact-${name}-error`} className="text-sm font-medium text-destructive">
        {state.errors[name][0]}
      </p>
    );

  return (
    <form action={action} noValidate className="flex min-w-0 flex-col gap-4 rounded-3xl bg-background p-5 text-foreground">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="contact-name">Tên của bạn</Label>
        <Input {...field("name")} autoComplete="name" />
        {error("name")}
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="contact-reply">Email hoặc số điện thoại</Label>
        <Input {...field("reply")} />
        {error("reply")}
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="contact-message">Nội dung</Label>
        <Textarea {...field("message")} />
        {error("message")}
      </div>
      <Button size="lg" disabled={pending} className="self-start">
        {pending ? "Đang gửi…" : "Gửi câu hỏi"}
      </Button>
      <p role="status" className="font-medium empty:hidden">{state.message}</p>
    </form>
  );
}
