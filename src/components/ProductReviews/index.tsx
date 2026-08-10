'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { Star } from 'lucide-react'
import clsx from 'clsx'

export function ProductReviews({ productId, reviews = [] }: { productId: string | number, reviews?: any[] }) {
  const [rating, setRating] = useState(5)
  const [hoverRating, setHoverRating] = useState(0)
  const [authorName, setAuthorName] = useState('')
  const [headline, setHeadline] = useState('')
  const [comment, setComment] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const averageRating = reviews.length ? (reviews.reduce((acc, rev) => acc + (rev.rating || 0), 0) / reviews.length).toFixed(1) : 0

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!authorName || !comment) {
      toast.error('Name and comment are required')
      return
    }

    setIsSubmitting(true)
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product: productId,
          rating,
          authorName,
          headline,
          comment,
        })
      })
      if (!res.ok) throw new Error('Failed to submit')
      
      toast.success('Review submitted! It will appear after moderation.')
      setAuthorName('')
      setHeadline('')
      setComment('')
      setRating(5)
    } catch (err) {
      toast.error('Something went wrong. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="py-16 mt-12 border-t border-border/50">
      <div className="flex flex-col md:flex-row gap-12">
        {/* Left Side: Summary & Form */}
        <div className="w-full md:basis-1/3">
          <h2 className="text-3xl font-serif italic text-foreground mb-4">Customer Reviews</h2>
          <div className="flex items-center gap-4 mb-8">
            <div className="text-4xl font-bold">{averageRating}</div>
            <div className="flex flex-col">
              <div className="flex text-primary">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className={clsx("w-4 h-4", s <= Math.round(Number(averageRating)) ? "fill-current" : "")} />
                ))}
              </div>
              <span className="text-xs text-muted-foreground mt-1 uppercase tracking-widest">{reviews.length} Reviews</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4 bg-accent/20 p-6 rounded-md border border-border/40">
            <h3 className="text-sm font-semibold uppercase tracking-widest mb-2">Write a Review</h3>
            
            <div>
              <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground block mb-2">Rating</label>
              <div className="flex gap-1" onMouseLeave={() => setHoverRating(0)}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star 
                    key={s} 
                    className={clsx("w-6 h-6 cursor-pointer transition-colors", (hoverRating || rating) >= s ? "fill-primary text-primary" : "text-muted-foreground")}
                    onMouseEnter={() => setHoverRating(s)}
                    onClick={() => setRating(s)}
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Name</label>
              <input type="text" required value={authorName} onChange={(e) => setAuthorName(e.target.value)} className="h-10 bg-background border border-border px-3 rounded-sm text-sm focus:outline-none focus:border-primary" placeholder="Your Name" />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Headline (Optional)</label>
              <input type="text" value={headline} onChange={(e) => setHeadline(e.target.value)} className="h-10 bg-background border border-border px-3 rounded-sm text-sm focus:outline-none focus:border-primary" placeholder="Most important point" />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Comment</label>
              <textarea required value={comment} onChange={(e) => setComment(e.target.value)} className="min-h-[100px] bg-background border border-border p-3 rounded-sm text-sm focus:outline-none focus:border-primary resize-y" placeholder="What did you like about this product?" />
            </div>

            <Button type="submit" disabled={isSubmitting} className="mt-2 w-full uppercase tracking-widest font-semibold rounded-sm">
              {isSubmitting ? 'Submitting...' : 'Submit Review'}
            </Button>
          </form>
        </div>

        {/* Right Side: Review List */}
        <div className="w-full md:basis-2/3 flex flex-col gap-6">
          {reviews.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-12 bg-accent/10 border border-border/40 rounded-md">
              <span className="text-4xl mb-4 opacity-50">✨</span>
              <h4 className="font-semibold text-lg">No reviews yet</h4>
              <p className="text-sm text-muted-foreground mt-2">Be the first to review this product!</p>
            </div>
          ) : (
            reviews.map((review, idx) => (
              <div key={review.id || idx} className="border-b border-border pb-6">
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex text-primary">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className={clsx("w-3 h-3", s <= review.rating ? "fill-current" : "text-muted-foreground")} />
                    ))}
                  </div>
                  {review.headline && <span className="font-semibold text-sm ml-2">{review.headline}</span>}
                </div>
                <p className="text-sm text-muted-foreground mb-4">{review.comment}</p>
                <div className="text-xs text-muted-foreground font-medium uppercase tracking-widest">
                  {review.authorName} • {review.createdAt ? new Date(review.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric'}) : ''}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
