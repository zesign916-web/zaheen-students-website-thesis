import { useEffect, useState } from "react";
import { BrandImage } from "@/components/brand-image";

export function WebsitePreloader({ onComplete }: { onComplete: () => void }) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    let finishTimer = 0;
    const startExit = () => {
      finishTimer = window.setTimeout(() => {
        setLeaving(true);
        finishTimer = window.setTimeout(onComplete, 520);
      }, 240);
    };

    if (document.readyState === "complete") {
      startExit();
    } else {
      window.addEventListener("load", startExit, { once: true });
    }

    return () => {
      window.removeEventListener("load", startExit);
      window.clearTimeout(finishTimer);
    };
  }, [onComplete]);

  return (
    <div className={`site-preloader${leaving ? " is-leaving" : ""}`} role="status" aria-label="Loading Zaheen Student">
      <div className="preloader-mark-wrap">
        <BrandImage filename="zahin-logo.png" alt="Zaheen Student logo" className="preloader-mark" width={112} height={112} />
      </div>
      <span className="preloader-caption">A learning initiative for every student</span>
    </div>
  );
}
