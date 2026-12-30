"use client";

import { useCallback, useId, useState } from "react";
import { isGmail } from "@/lib/contact-email";

const warning = "Gmail addresses aren’t accepted. Please use another email.";

type Props = {
  label: string;
  className: string;
  placeholder?: string;
  defaultValue?: string;
  onChange?: (email: string) => void;
};

export function ContactEmailField({ label, className, placeholder, defaultValue = "", onChange }: Props) {
  const errorId = useId();
  const [blocked, setBlocked] = useState(() => isGmail(defaultValue));

  // The browser may have filled the field before the form became interactive.
  const validate = useCallback((input: HTMLInputElement | null) => {
    if (!input) return;
    const gmail = isGmail(input.value);
    input.setCustomValidity(gmail ? warning : "");
    setBlocked(gmail);
  }, []);

  return (
    <>
      <label className={className}>
        <span>{label}</span>
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          maxLength={160}
          placeholder={placeholder}
          defaultValue={defaultValue}
          aria-invalid={blocked || undefined}
          aria-describedby={blocked ? errorId : undefined}
          ref={validate}
          onChange={(e) => {
            validate(e.currentTarget);
            onChange?.(e.target.value);
          }}
          onInvalid={(e) => {
            if (!blocked) return;
            // Keep the browser's validation bubble from covering the inline warning.
            e.preventDefault();
            e.currentTarget.focus();
          }}
        />
      </label>
      {blocked && <p id={errorId} className="contact-email-error" role="alert">{warning}</p>}
    </>
  );
}
