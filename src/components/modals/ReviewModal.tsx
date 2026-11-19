import React, { useState, useEffect } from 'react';
import { X, Star, Heart } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ReviewModal: React.FC = () => {
  const { reviewModalBusiness, closeReviewModal, addReview, currentUser } = useApp();
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [userName, setUserName] = useState(currentUser?.name || '');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!reviewModalBusiness) return;
    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
    };
  }, [reviewModalBusiness]);

  if (!reviewModalBusiness) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim() || !comment.trim()) return;

    setSubmitting(true);
    setTimeout(() => {
      addReview({
        businessId: reviewModalBusiness.id,
        userName: userName.trim(),
        rating,
        comment: comment.trim(),
      });
      setSubmitting(false);
      closeReviewModal();
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-soft-lg border border-surface-border p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900 font-heading">
              Write a Review
            </h3>
            <p className="text-xs text-slate-500">
              For {reviewModalBusiness.name}
            </p>
          </div>
          <button
            onClick={closeReviewModal}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Close review modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Star Rating Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Your Rating
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-1 text-slate-300 hover:text-marigold-500 transition-colors focus:outline-none cursor-pointer"
                  aria-label={`Rate ${star} star`}
                >
                  <Star
                    className={`w-7 h-7 ${
                      (hoverRating || rating) >= star
                        ? 'fill-marigold-500 text-marigold-500'
                        : 'text-slate-200'
                    }`}
                  />
                </button>
              ))}
              <span className="text-sm font-bold text-slate-800 ml-2">
                {rating} / 5 Stars
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Your Name *
            </label>
            <input
              type="text"
              required
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="e.g. Anjali M. or Priya K."
              className="w-full px-3 py-2 text-sm rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Your Review & Experience *
            </label>
            <textarea
              required
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tell others what you ordered, how it tasted, packaging, timeliness, or craftsmanship..."
              className="w-full px-3 py-2 text-sm rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700 focus:border-transparent resize-none"
            />
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Heart className="w-4 h-4 text-plum-700 fill-plum-700 shrink-0" />
            <span>Honest reviews empower local women entrepreneurs in Kerala!</span>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={closeReviewModal}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 bg-plum-700 hover:bg-plum-800 text-white font-semibold text-sm rounded-xl transition-colors shadow-soft cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Post Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
