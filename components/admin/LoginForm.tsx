"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "@/app/admin/actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, null);
  return (
    <form action={action} className="space-y-4">
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold">رمز ورود</span>
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          required
          dir="ltr"
          className="w-full rounded-xl border border-border bg-white px-4 py-3 text-base outline-none transition focus:border-brand focus:ring-2 focus:ring-brand-soft"
        />
      </label>
      {state?.message && (
        <p role="alert" className="rounded-xl bg-brand-soft px-3 py-2 text-sm leading-6 text-brand">
          {state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-brand py-3 text-base font-bold text-on-brand transition hover:bg-brand-dark disabled:opacity-50"
      >
        {pending ? "در حال ورود..." : "ورود"}
      </button>
    </form>
  );
}
