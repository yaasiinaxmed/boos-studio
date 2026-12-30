"use client";
import { Download, X } from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { designs } from "@/lib/designs";
type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
};
export default function Install({ so }: { so: boolean }) {
  const [install, offer] = useState<InstallEvent>();
  const [installed, hide] = useState(false);
  const help = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)");
    function detect() {
      hide(
        standalone.matches ||
          !!(navigator as Navigator & { standalone?: boolean }).standalone,
      );
    }
    function ready(e: Event) {
      e.preventDefault();
      offer(e as InstallEvent);
    }
    function done() {
      offer(undefined);
      hide(true);
    }
    detect();
    standalone.addEventListener("change", detect);
    window.addEventListener("beforeinstallprompt", ready);
    window.addEventListener("appinstalled", done);
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      const chunks = Array.from(document.scripts, (s) => s.src).join("|");
      let hash = 0;
      for (const c of chunks)
        hash = (Math.imul(31, hash) + c.charCodeAt(0)) >>> 0;
      navigator.serviceWorker
        .register("/sw.js?v=" + hash + "&styles=" + designs.length, {
          updateViaCache: "none",
        })
        .catch((e) => console.warn("Offline setup failed", e));
    }
    return () => {
      standalone.removeEventListener("change", detect);
      window.removeEventListener("beforeinstallprompt", ready);
      window.removeEventListener("appinstalled", done);
    };
  }, []);
  if (installed) return null;
  const label = so ? "Ku rakib" : "Install app";
  return (
    <>
      <button
        className="install"
        title={label}
        aria-label={label}
        onClick={async () => {
          if (install) {
            offer(undefined);
            try {
              await install.prompt();
              if ((await install.userChoice).outcome === "accepted") hide(true);
              return;
            } catch {}
          }
          help.current?.showModal();
        }}
      >
        <Download />
        <span>{label}</span>
      </button>
      <dialog className="roomDialog" ref={help}>
        <h2>
          {label}
          <button aria-label="Close" onClick={() => help.current?.close()}>
            <X />
          </button>
        </h2>
        <p>
          <b>iPhone / iPad</b>
          <br />
          Open in Safari, tap Share, then Add to Home Screen. Enable Open as Web
          App if shown and tap Add.
        </p>
        <p>
          <b>Android</b>
          <br />
          Open the browser menu and choose Install app or Add to Home screen.
        </p>
        <p>
          <b>Desktop</b>
          <br />
          Use the install icon in Chrome or Edge. In Safari on Mac, choose File
          → Add to Dock.
        </p>
        <p>
          Projects are saved on this device. Export a copy before switching
          browsers.
        </p>
      </dialog>
    </>
  );
}
