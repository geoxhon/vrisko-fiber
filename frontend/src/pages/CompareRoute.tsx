import { Spinner } from "@heroui/react";
import { lazy, Suspense } from "react";
import { useEffect, useState } from "react";

const CompareDesktop = lazy(() => import("./Compare"));
const CompareMobile  = lazy(() => import("./CompareMobile")); // the file I made

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState<boolean | null>(null);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = (e: MediaQueryListEvent) => setMatches(e.matches);
    setMatches(mql.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}

export default function CompareRoute() {
  const isMobile = useMediaQuery("(max-width: 767px)");

  // avoid hydration glitches; render nothing until client knows the width
  if (isMobile === null) return null;

  const Cmp = isMobile ? CompareMobile : CompareDesktop;
  return (
    <Suspense fallback={<div className="p-6"><Spinner color="warning" label="Loading.." /></div>}>
      <Cmp />
    </Suspense>
  );
}