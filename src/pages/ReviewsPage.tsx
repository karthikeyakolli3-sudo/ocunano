import React, { useEffect, useState } from 'react';
import { useOutletContext, Link } from 'react-router-dom';
import { useStore } from '../lib/store';
import { api } from '../lib/api';
import { Loader2 } from 'lucide-react';

export function ReviewsPage() {
  const { user } = useStore();
  const { setIsAuthOpen } = useOutletContext<{ setIsAuthOpen: (open: boolean) => void }>();
  const [productId, setProductId] = useState<number | null>(null);
  const [productName, setProductName] = useState<string>('');
  const [reviews, setReviews] = useState<Array<{ id: number; user_name: string; rating: number; comment: string; created_at: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [averageRating, setAverageRating] = useState<number | null>(null);
  const [reviewCount, setReviewCount] = useState<number>(0);
  const [rating, setRating] = useState<number>(0);
  const [comment, setComment] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const loadReviews = async (id: number) => {
    setLoading(true);
    try {
      const reviewsData = await api.reviews.list(id);
      setReviews(reviewsData);

      const summaryData = await api.reviews.summary(id);
      setAverageRating(summaryData.averageRating ?? null);
      setReviewCount(summaryData.count);
    } catch (err) {
      console.error('Failed to load reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  // Load reviews for a product (from URL param)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const pid = params.get('productId');
    if (pid) {
      const id = Number(pid);
      setProductId(id);
      loadReviews(id);
      api.products.get(String(id))
        .then((p) => setProductName(p.name))
        .catch(() => {});
    } else {
      setLoading(false);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setIsAuthOpen(true);
      return;
    }

    if (productId === null || rating === 0 || !comment.trim()) {
      setSubmitError('Please select a rating and write a comment.');
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(false);
    try {
      await api.reviews.create({
        productId,
        rating,
        comment: comment.trim()
      });
      setRating(0);
      setComment('');
      setSubmitSuccess(true);
      await loadReviews(productId);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!productId) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-16">
        <h1 className="text-4xl font-extrabold tracking-tight mb-8">Product Reviews</h1>
        <p className="text-slate-500 text-lg">Select a product to view reviews.</p>
        <Link to="/catalog" className="inline-block px-6 py-3 rounded-xl bg-brand-blue text-white font-semibold hover:bg-brand-blue/90 transition-colors">Browse Catalog</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <div className="mb-8">
        <h1 className="text-4xl font-extrabold tracking-tight mb-4">Reviews for {productName}</h1>
        <p className="text-slate-500 text-lg">{reviewCount} review{s(reviewCount)}</p>
      </div>

      {/* Average Rating */}
      {averageRating !== null ? (
        <div className="mb-6">
          <div className="flex text-slate-400 text-sm">
            {Array(5).fill(0).map((_, i) => (
              <span
                key={i}
                className={`on-brand-sage fill-current text-slate-400 mr-0.5 ${
                  i < averageRating ? 'text-brand-sage' : ''
                }`}
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M12 2c5.523 0 10 4.477 10 10s-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2zM12 4l-2 6h4l2-6zm0 10l-2 6h8l2-6zm-7.2-4.3l1.6 5h1.8l1.6-5h-1.8zm11.2 4.3l1.6 5h1.8l1.6-5h-1.8z" />
                </svg>
              </span>
            ))}
          </div>
          <p className="text-slate-500 text-sm mt-1">({averageRating.toFixed(1)} avg)</p>
        </div>
      ) : (
        <div className="mb-6">
          <p className="text-slate-500 text-sm">No ratings yet</p>
        </div>
      )}

      {/* Reviews List */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 text-brand-blue animate-spin" />
        </div>
      ) : reviews.length === 0 ? (
        <p className="text-slate-500 text-center">Be the first to review this product!</p>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review.id} className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-brand-blue/20 flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-medium text-brand-blue">
                  {review.user_name?.charAt(0) || 'U'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-brand-sage">{review.user_name}</p>
                <p className="text-slate-500 text-sm">{review.comment}</p>
              </div>
              <div className="text-brand-sage text-sm">
                {Array(Math.round(review.rating)).fill(0).map((_, i) => (
                  <svg
                    key={i}
                    className="w-3 h-3 fill-current text-brand-sage"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M12 2c5.523 0 10 4.477 10 10s-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2zM12 4l-2 6h4l2-6zm0 10l-2 6h8l2-6zm-7.2-4.3l1.6 5h1.8l1.6-5h-1.8zm11.2 4.3l1.6 5h1.8l1.6-5h-1.8z" />
                  </svg>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Write a Review */}
      {user ? (
        <div className="pt-8 border-t border-slate-800/80 mt-8">
          <h2 className="text-2xl font-bold mb-4">Write a Review</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <p className="text-slate-500 text-sm">Rating</p>
              <div className="flex text-brand-sage text-sm" role="radiogroup" aria-label="Rating">
                {Array(5).fill(0).map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`${i + 1} star${i === 0 ? '' : 's'}`}
                    aria-checked={rating === i + 1}
                    onClick={() => setRating(i + 1)}
                    className={`mr-1 transition-colors ${rating >= i + 1 ? 'text-brand-sage' : 'text-slate-400 hover:text-brand-cyan'}`}
                  >
                    <svg
                      className="w-4 h-4"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M12 2c5.523 0 10 4.477 10 10s-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2zM12 4l-2 6h4l2-6zm0 10l-2 6h8l2-6zm-7.2-4.3l1.6 5h1.8l1.6-5h-1.8zm11.2 4.3l1.6 5h1.8l1.6-5h-1.8z" />
                    </svg>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-slate-500 text-sm">Comment</p>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full bg-slate-800/50 border border-slate-700/80 rounded-xl px-4 py-3 text-brand-sage placeholder-slate-500 focus:outline-none focus:border-brand-blue transition-colors resize-minimal"
                placeholder="Share your experience with this product..."
              ></textarea>
            </div>
            {submitError && <p className="text-red-400 text-sm">{submitError}</p>}
            {submitSuccess && <p className="text-brand-sage text-sm">Thank you! Your review has been posted.</p>}
            <button
              type="submit"
              disabled={submitting || rating === 0 || !comment.trim()}
              className="w-full py-3 rounded-xl bg-brand-blue hover:bg-brand-blue/90 text-white font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>
      ) : (
        <div className="pt-8 border-t border-slate-800/80 mt-8">
          <h2 className="text-2xl font-bold mb-4">Write a Review</h2>
          <p className="text-slate-500 text-sm">Please sign in to write a review.</p>
          <button
            onClick={() => setIsAuthOpen?.(true)}
            className="inline-block px-6 py-3 rounded-xl bg-brand-blue text-white font-medium hover:bg-brand-blue/90 transition-colors"
          >
            Sign In
          </button>
        </div>
      )}
    </div>
  );
}

// Helper for pluralization
function s(count: number) {
  return count === 1 ? '' : 's';
}