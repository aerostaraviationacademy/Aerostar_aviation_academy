import type { ModuleGroup } from '../../data/courseModuleGroups'
import Accordion from './Accordion'

type CurriculumAccordionProps = {
  groups: ModuleGroup[]
}

export default function CurriculumAccordion({ groups }: CurriculumAccordionProps) {
  const entries = groups.map((group) => ({
    id: group.title,
    title: group.title,
    badge: group.modules.length === 1 ? '1 module' : `${group.modules.length} modules`,
    content: (
      <div className="curriculum-modules grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {group.modules.map((module) => (
          <div
            key={module}
            className="curriculum-module flex items-start gap-2 rounded-lg border border-[rgba(43,62,255,0.16)] bg-surface px-3 py-2.5"
          >
            <span className="curriculum-module__check shrink-0 text-sm font-bold leading-none text-primary">
              &#10003;
            </span>
            <span className="curriculum-module__label text-sm leading-snug text-navy">{module}</span>
          </div>
        ))}
      </div>
    ),
  }))

  return (
    <div className="curriculum-accordion">
      <Accordion entries={entries} defaultOpenIndex={0} />
    </div>
  )
}