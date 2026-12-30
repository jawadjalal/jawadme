"use client";

import { useId, useState } from "react";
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
          ref={(input) => { input?.setCustomValidity(blocked ? warning : ""); }}
          onChange={(e) => {
            setBlocked(isGmail(e.target.value));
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
