"use client";

import { useEffect } from "react";
import Swal, { type SweetAlertIcon, type SweetAlertOptions } from "sweetalert2";

const TOAST_ICONS = new Set<string>(["success", "warning", "error", "info"]);

function patchSwalToTopRightToast() {
  if (typeof window === "undefined") return;
  const swalAny = Swal as any;
  if (swalAny.__siakTopRightToastPatched) return;

  const originalFire = Swal.fire.bind(Swal);

  swalAny.fire = (...args: any[]) => {
    let opts: SweetAlertOptions | null = null;

    if (args.length === 1 && args[0] && typeof args[0] === "object") {
      opts = { ...(args[0] as SweetAlertOptions) };
    } else if (typeof args[0] === "string") {
      opts = {
        title: args[0],
        ...(typeof args[1] === "string" ? { text: args[1] } : {}),
        ...(typeof args[2] === "string" ? { icon: args[2] as SweetAlertIcon } : {}),
      };
    }

    if (opts) {
      const iconStr = opts.icon ? String(opts.icon) : "";
      const isNotificationAlert =
        TOAST_ICONS.has(iconStr) &&
        opts.toast !== false &&
        !opts.showCancelButton &&
        !opts.showDenyButton &&
        !opts.input &&
        !opts.preConfirm &&
        !opts.didOpen &&
        opts.allowOutsideClick !== false;

      if (isNotificationAlert) {
        const isError = iconStr === "error";
        const isWarning = iconStr === "warning";
        return originalFire({
          ...opts,
          toast: true,
          position: "top-end",
          showConfirmButton: false,
          showCloseButton: true,
          timer: opts.timer ?? (isError ? 4500 : isWarning ? 3800 : 3000),
          timerProgressBar: true,
          backdrop: false,
          customClass: {
            popup: "rounded-xl shadow-lg border border-gray-100 text-xs",
            ...(typeof opts.customClass === "object" && opts.customClass !== null
              ? opts.customClass
              : {}),
          },
          didOpen: (toast) => {
            toast.addEventListener("mouseenter", Swal.stopTimer);
            toast.addEventListener("mouseleave", Swal.resumeTimer);
          },
        });
      }
    }

    return (originalFire as any)(...args);
  };

  swalAny.__siakTopRightToastPatched = true;
}

if (typeof window !== "undefined") {
  patchSwalToTopRightToast();
}

export default function SwalToastConfig() {
  useEffect(() => {
    patchSwalToTopRightToast();
  }, []);

  return null;
}
