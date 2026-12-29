export function RatingDots({ value }: { value: number }) {
  return (
    <span className="rating-dots" role="img" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((dot) => <i key={dot} className={dot <= value ? 'is-on' : undefined} />)}
    </span>
  )
}
