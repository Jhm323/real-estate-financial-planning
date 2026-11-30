"use client";

import "./SectionNav.css";

interface SectionNavProps {
  sections: { id: string; label: string }[];
}

function sectionElements(): HTMLDetailsElement[] {
  return [...document.querySelectorAll<HTMLDetailsElement>("details[id]")];
}

/** Opens a collapsed section before the browser scrolls to it. */
function openSection(id: string) {
  const target = document.getElementById(id);
  if (target instanceof HTMLDetailsElement) target.open = true;
}

const setAllOpen = (open: boolean) => sectionElements().forEach((section) => (section.open = open));

export function SectionNav({ sections }: SectionNavProps) {
  return (
    <nav className="section-nav" aria-label="Finance sections">
      <ul className="section-nav__list">
        {sections.map((section) => (
          <li key={section.id}>
            <a className="section-nav__link" href={`#${section.id}`} onClick={() => openSection(section.id)}>
              {section.label}
            </a>
          </li>
        ))}
      </ul>
      <div className="section-nav__toggles">
        <button className="section-nav__toggle" type="button" onClick={() => setAllOpen(true)}>
          Expand all
        </button>
        <button className="section-nav__toggle" type="button" onClick={() => setAllOpen(false)}>
          Collapse all
        </button>
      </div>
    </nav>
  );
}
