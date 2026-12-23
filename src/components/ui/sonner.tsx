"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";
import {
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
  OctagonXIcon,
  Loader2Icon,
} from "lucide-react";

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      className="toaster group no-print"
      icons={{
        success: <CircleCheckIcon className="size-4 text-brand-teal" />,
        info: <InfoIcon className="size-4 text-brand-teal" />,
        warning: <TriangleAlertIcon className="size-4 text-brand-orange" />,
        error: <OctagonXIcon className="size-4 text-destructive" />,
        loading: <Loader2Icon className="size-4 animate-spin text-brand-teal" />,
      }}
      style={
        {
          "--normal-bg": "#ffffff",
          "--normal-text": "#142424",
          "--normal-border": "#dce5e5",
          "--border-radius": "0.625rem",
        } as React.CSSProperties
      }
      {...props}
    />
  );
};

export { Toaster };
