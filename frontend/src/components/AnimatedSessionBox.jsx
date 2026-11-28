/*
From Uiverse.io by AmIt-DasIT - https://uiverse.io/AmIt-DasIT/weak-donkey-85
MIT License, Copyright (c) AmIt-DasIT (AmitDas)
*/
import { Link } from "react-router-dom";
import "./AnimatedSessionBox.css";

export default function AnimatedSessionBox({
  to,
  href,
  onClick,
  label,
  subtitle,
  trailing,
  variant = "default", // default | lime | cobalt
  interactive = Boolean(to || href || onClick),
  className = "",
  children,
  ...props
}) {
  const variantClass =
    variant === "lime"
      ? "uiverse-session-box--lime"
      : variant === "cobalt"
      ? "uiverse-session-box--cobalt"
      : "";

  const classes = [
    "uiverse-session-box",
    interactive ? "uiverse-session-box--interactive" : "",
    variantClass,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const inner = children || (
    <div className="uiverse-session-row">
      <div className="uiverse-session-text">
        {label && <span className="uiverse-session-label font-heading">{label}</span>}
        {subtitle && <span className="uiverse-session-sub">{subtitle}</span>}
      </div>
      {trailing !== undefined ? (
        <span className="uiverse-session-arrow" aria-hidden="true">
          {trailing}
        </span>
      ) : interactive ? (
        <span className="uiverse-session-arrow" aria-hidden="true">
          ›
        </span>
      ) : null}
    </div>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {inner}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {inner}
      </a>
    );
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={`text-left ${classes}`} {...props}>
        {inner}
      </button>
    );
  }

  return (
    <div className={classes} {...props}>
      {inner}
    </div>
  );
}
