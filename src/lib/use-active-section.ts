import { useEffect, useState } from "react"

/** Id of the section currently crossing the upper third of the screen. */
export function useActiveSection() {
  const [active, setActive] = useState("")
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-30% 0px -65% 0px" },
    )
    document.querySelectorAll("section").forEach((s) => observer.observe(s))
    return () => observer.disconnect()
  }, [])
  return active
}
