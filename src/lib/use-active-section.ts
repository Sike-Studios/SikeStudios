import { useEffect, useState } from "react"

/** Id of the section currently crossing the upper third of the screen. */
export function useActiveSection() {
  const [active, setActive] = useState("")
  useEffect(() => {
    const seen = new Set<Element>()
    const all = [...document.querySelectorAll<HTMLElement>("section, [data-spy]")]
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)))
      const last = all.filter((el) => seen.has(el)).pop()
      if (last) setActive(last.dataset.spy ?? last.id)
    }, { rootMargin: "-30% 0px -65% 0px" })
    all.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])
  return active
}
