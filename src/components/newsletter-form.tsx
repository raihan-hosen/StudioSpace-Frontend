"use client";

import { ArrowRight, Check } from "lucide-react";
import { useId, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Footer newsletter capture. This is the visual-foundation version: it
 * validates locally and confirms inline. Wiring it to a real list endpoint
 * happens with the booking/notification work; the markup already exposes a
 * proper label, `aria-invalid`, `aria-describedby` and a polite live region.
 */
export function NewsletterForm() {
  const id = useId();
  const inputId = `${id}-email`;
  const messageId = `${id}-message`;
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "error" | "success">("idle");

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (!EMAIL_PATTERN.test(email.trim())) {
      setState("error");
      return;
    }
    setState("success");
    setEmail("");
  }

  return (
    <div>
      <p className="eyebrow text-night-muted" id={`${id}-label`}>
        The dispatch
      </p>
      <p className="mt-3 max-w-sm text-sm leading-relaxed text-night-muted">
        New spaces, studio tours and booking notes. One considered email a month.
      </p>
      <form className="mt-4 flex max-w-md gap-2" onSubmit={handleSubmit} noValidate>
        <label htmlFor={inputId} className="sr-only">
          Email address for the newsletter
        </label>
        <Input
          id={inputId}
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (state !== "idle") setState("idle");
          }}
          aria-invalid={state === "error"}
          aria-describedby={state === "idle" ? undefined : messageId}
          className="h-12 border-cream/20 bg-cream/[0.04] text-cream placeholder:text-night-muted/80 focus-visible:border-cream hover:border-cream/40"
        />
        <Button
          type="submit"
          variant="inverse"
          size="icon"
          className="size-12 shrink-0"
          aria-label="Subscribe to the newsletter"
        >
          <ArrowRight className="size-4" aria-hidden="true" />
        </Button>
      </form>
      <p
        id={messageId}
        role={state === "error" ? "alert" : "status"}
        aria-live="polite"
        className="mt-2 min-h-5 text-xs text-night-muted"
      >
        {state === "error" ? (
          <span className="text-[#f0a59b]">Please enter a valid email address.</span>
        ) : state === "success" ? (
          <span className="inline-flex items-center gap-1.5 text-cream">
            <Check className="size-3.5" aria-hidden="true" />
            You&apos;re on the list. Welcome to the inside track.
          </span>
        ) : null}
      </p>
    </div>
  );
}
