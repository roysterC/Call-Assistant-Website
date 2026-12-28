import type { ComponentProps, ReactNode } from "react";

/** Small pieces shared by the sections of /stamps. */

export const button = {
  base: "inline-flex cursor-pointer items-center justify-center rounded-full font-semibold transition-[background-color,box-shadow,transform] duration-200 active:scale-[0.98] disabled:cursor-default disabled:opacity-60",
  lg: "min-h-14 px-7 text-[17px]",
  md: "min-h-11.5 px-5 text-[15px]",
  berry: "bg-berry text-on-berry hover:bg-berry-hover",
  ink: "bg-ink text-paper hover:bg-ink-soft",
  quiet: "bg-card text-ink hover:bg-line",
  outline: "text-ink inset-ring-[1.5px] inset-ring-ink hover:bg-card",
};

export function Heading({ children, className = "", id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <h2 id={id} className={`text-[clamp(2.25rem,4.7vw,4.1rem)] leading-[1.02] font-bold tracking-[-0.04em] ${className}`}>
      {children}
    </h2>
  );
}

export function Wide({ className = "", ...props }: ComponentProps<"div">) {
  return <div className={`mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-10 ${className}`} {...props} />;
}

/** A choice that stays pressed. */
export function Choice({ on, className = "", ...props }: { on: boolean } & ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-pressed={on}
      className={`${button.base} ${button.md} px-4.5 inset-ring-[1.5px] ${on ? "bg-ink text-paper inset-ring-ink" : "bg-surface text-ink inset-ring-line-strong hover:inset-ring-ink"} ${className}`}
      {...props}
    />
  );
}

export function Phone({ children, className = "", inside = "" }: { children: ReactNode; className?: string; inside?: string }) {
  return (
    <div className={`flex flex-col rounded-[48px] bg-phone p-2.5 ${className}`}>
      <div className={`flex flex-1 flex-col gap-2.5 rounded-[38px] px-3 pt-8.5 pb-3.5 text-on-berry ${inside || "bg-linear-170 from-wallpaper-from via-wallpaper-via via-55% to-wallpaper-to"}`}>{children}</div>
    </div>
  );
}

export function LockScreenClock() {
  return (
    <div aria-hidden="true" className="pb-3 text-center">
      <span className="block text-[15px] font-medium">Friday</span>
      <span className="block text-[68px] leading-none font-semibold tracking-[-0.04em] tabular-nums">14:32</span>
    </div>
  );
}

export function PhoneMessage({ from, when = "now", children, className = "bg-white" }: { from: string; when?: string; children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-[18px] px-3.5 py-3 text-sm leading-[1.35] text-on-tint ${className}`}>
      <span className="flex justify-between gap-2">
        <b className="font-semibold">{from}</b>
        <span className="text-[13px] text-on-tint-soft">{when}</span>
      </span>
      {children}
    </div>
  );
}
