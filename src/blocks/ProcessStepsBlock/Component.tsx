import React from 'react'

type Props = {
  title: string
  subtitle?: string | null
  steps?: {
    title: string
    description: string
    icon?: string | null
    id?: string | null
  }[] | null
}

const getIcon = (iconStr?: string | null) => {
  switch (iconStr) {
    case 'gift':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 12 20 22 4 22 4 12"></polyline><rect x="2" y="7" width="20" height="5"></rect><line x1="12" y1="22" x2="12" y2="7"></line><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"></path><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"></path></svg>
      )
    case 'design':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
      )
    case 'check':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 11 12 14 22 4"></polyline><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>
      )
    case 'truck':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>
      )
    default:
      return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 16 16 12 12 8"></polyline><line x1="8" y1="12" x2="16" y2="12"></line></svg>
      )
  }
}

export const ProcessStepsBlock: React.FC<Props> = ({ title, subtitle, steps }) => {
  if (!steps || steps.length === 0) return null

  return (
    <section className="w-full py-20 bg-background text-center border-t border-border/50">
      <div className="container mx-auto">
        <div className="max-w-2xl mx-auto mb-16">
          {subtitle && (
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-muted-foreground">{subtitle}</p>
          )}
          {title && <h2 className="font-serif italic text-4xl text-foreground md:text-5xl">{title}</h2>}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, idx) => (
            <div key={step.id || idx} className="flex flex-col items-center relative group">
              {/* Connector line for desktop */}
              {idx !== steps.length - 1 && (
                <div className="hidden lg:block absolute top-12 left-[60%] right-[-40%] h-px bg-border group-hover:bg-primary/50 transition-colors z-0"></div>
              )}
              
              <div className="w-24 h-24 mb-6 rounded-full bg-muted flex items-center justify-center text-foreground z-10 group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300 shadow-sm border border-border">
                {getIcon(step.icon)}
              </div>
              
              <h3 className="text-xl font-serif text-foreground mb-3">{step.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-[220px]">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
