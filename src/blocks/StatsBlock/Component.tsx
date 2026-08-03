import React from 'react'

export const StatsBlock: React.FC<any> = ({ stats }) => {
  if (!stats || stats.length === 0) return null

  // Ensure only up to 3 stats are displayed for 3-column symmetry
  const displayedStats = stats.slice(0, 3)

  return (
    <section className="w-full py-20 md:py-32 bg-primary text-primary-foreground">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-12 text-center divide-y sm:divide-y-0 sm:divide-x divide-primary-foreground/20">
          {displayedStats.map((stat: any, index: number) => (
            <div
              key={index}
              className="flex flex-col items-center justify-center pt-8 sm:pt-0 group"
            >
              <span className="text-4xl md:text-6xl font-serif italic mb-4 group-hover:scale-110 transition-transform duration-500">
                {stat.value}
              </span>
              <span className="text-sm md:text-base uppercase tracking-[0.2em] font-medium opacity-80">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
