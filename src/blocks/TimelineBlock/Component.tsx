import React from 'react'

export const TimelineBlock: React.FC<any> = ({ eyebrow, title, events }) => {
  return (
    <section className="w-full py-16 md:py-24 bg-muted/30">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="text-center mb-16">
          {eyebrow && (
            <span className="text-xs uppercase tracking-widest font-semibold text-muted-foreground mb-4 block">
              {eyebrow}
            </span>
          )}
          <h2 className="text-3xl md:text-5xl font-serif italic text-foreground">
            {title}
          </h2>
        </div>

        <div className="relative border-l border-border ml-4 md:ml-8 pl-8 md:pl-12 space-y-16">
          {events?.map((event: any, index: number) => (
            <div key={index} className="relative group">
              {/* Timeline dot */}
              <div className="absolute -left-[37px] md:-left-[53px] top-1 w-3 h-3 bg-background border-2 border-primary rounded-full group-hover:scale-150 group-hover:bg-primary transition-all duration-300" />
              
              <div className="flex flex-col">
                <span className="text-primary font-bold tracking-widest text-lg md:text-xl mb-2 font-serif italic">
                  {event.year}
                </span>
                <h3 className="text-xl md:text-2xl font-semibold text-foreground mb-3">
                  {event.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed text-base md:text-lg">
                  {event.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
