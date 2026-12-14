'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, BookOpenText } from 'lucide-react'
import { RevealHeading } from '@/components/motion/reveal-heading'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

type ResourceCategory =
  | 'Hiring insights'
  | 'Career guides'
  | 'Skill development'
  | 'Industry updates'

type CategoryFilter = 'all' | ResourceCategory

type ResourceEntry = {
  slug: string
  title: string
  data: {
    category: ResourceCategory
    description?: string
    date?: string
    status: 'draft' | 'published'
  }
}

const categories: { value: CategoryFilter; label: string }[] = [
  { value: 'all', label: 'All resources' },
  { value: 'Hiring insights', label: 'Hiring insights' },
  { value: 'Career guides', label: 'Career guides' },
  { value: 'Skill development', label: 'Skill development' },
  { value: 'Industry updates', label: 'Industry updates' },
]

const placeholders = ['resource-placeholder-1', 'resource-placeholder-2', 'resource-placeholder-3']

function formatDate(date: string) {
  return new Intl.DateTimeFormat('en', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(`${date}T00:00:00`))
}

function ResourceCard({ resource }: { resource: ResourceEntry }) {
  return (
    <Link className="resource-card" href={`/resources/${resource.slug}`}>
      <div className="resource-card-topline">
        <span className="resource-category-label">{resource.data.category}</span>
        <ArrowUpRight aria-hidden="true" />
      </div>
      <RevealHeading as="h2">{resource.title}</RevealHeading>
      {resource.data.description && <p>{resource.data.description}</p>}
      <div className="resource-card-meta">
        {resource.data.date ? <time dateTime={resource.data.date}>{formatDate(resource.data.date)}</time> : <span>Resource</span>}
        <span className="resource-read-link">Read resource <ArrowUpRight aria-hidden="true" /></span>
      </div>
    </Link>
  )
}

export function ResourceLibrary({ entries }: { entries: ResourceEntry[] }) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('all')
  const visibleEntries = entries.filter((entry) =>
    selectedCategory === 'all' || entry.data.category === selectedCategory,
  )

  return (
    <div className="resource-library">
      <ToggleGroup
        aria-label="Filter resources by category"
        className="resource-category-filter"
        value={[selectedCategory]}
        onValueChange={(value) => {
          const nextCategory = value.find((item) => item !== selectedCategory)
          setSelectedCategory((nextCategory as CategoryFilter | undefined) ?? 'all')
        }}
      >
        {categories.map((category) => (
          <ToggleGroupItem key={category.value} value={category.value} variant="outline">
            {category.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      {visibleEntries.length > 0 ? (
        <div className="resource-grid" aria-live="polite">
          {visibleEntries.map((entry) => <ResourceCard key={entry.slug} resource={entry} />)}
        </div>
      ) : entries.length === 0 && selectedCategory === 'all' ? (
        <div className="resource-grid resource-grid-placeholders" aria-label="Upcoming resources">
          {placeholders.map((placeholder) => (
            <article className="resource-card resource-card-placeholder" key={placeholder}>
              <span className="resource-placeholder-icon"><BookOpenText aria-hidden="true" /></span>
              <span className="resource-category-label">Resource library</span>
              <RevealHeading as="h2">Coming soon</RevealHeading>
              <p>A new JobCred resource will appear here when it&apos;s ready.</p>
              <span className="resource-card-meta">In development</span>
            </article>
          ))}
        </div>
      ) : (
        <div className="resource-empty-state" aria-live="polite">
          <p>No published resources in {selectedCategory} yet.</p>
          <button type="button" onClick={() => setSelectedCategory('all')}>View all resources</button>
        </div>
      )}
    </div>
  )
}
