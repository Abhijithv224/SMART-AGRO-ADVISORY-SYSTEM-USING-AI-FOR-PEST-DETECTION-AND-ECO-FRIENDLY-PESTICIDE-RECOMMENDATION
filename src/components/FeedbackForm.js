import React, { useState, useEffect } from 'react';

/**
 * FeedbackForm - Collects user feedback on prediction accuracy and treatment usefulness.
 * Props:
 *  - prediction: { predicted_class, confidence } from the prediction result
 */
const FeedbackForm = ({ prediction }) => {
  const [isCorrect, setIsCorrect] = useState(null);         // true | false | null
  const [correctDisease, setCorrectDisease] = useState(''); // selected correct disease
  const [rating, setRating] = useState(0);                  // 1-5 stars
  const [hoveredStar, setHoveredStar] = useState(0);        // for star hover effect
  const [comments, setComments] = useState('');             // optional textarea
  const [diseaseList, setDiseaseList] = useState([]);       // list from /classes
  const [submitting, setSubmitting] = useState(false);      // prevent double-submit
  const [submitted, setSubmitted] = useState(false);        // show success message
  const [submitError, setSubmitError] = useState(null);     // error message

  const apiBase = (process.env.REACT_APP_API_URL || '').replace(/\/$/, '');

  // Fetch known disease list for the dropdown
  useEffect(() => {
    fetch(`${apiBase}/classes`)
      .then((res) => res.json())
      .then((data) => {
        if (data.classes) {
          setDiseaseList(data.classes);
        }
      })
      .catch(() => {
        // Silently fail; dropdown stays empty which is acceptable
      });
  }, [apiBase]);

  const handleSubmit = async () => {
    if (isCorrect === null || rating === 0) {
      setSubmitError('Please answer whether the prediction was correct and provide a star rating.');
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    const payload = {
      predicted_disease: prediction.predicted_class,
      confidence: parseFloat((prediction.confidence * 100).toFixed(1)),
      is_correct: isCorrect,
      correct_disease: isCorrect ? '' : correctDisease,
      rating,
      comments,
      timestamp: new Date().toISOString(),
    };

    try {
      const res = await fetch(`${apiBase}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || 'Submission failed');
      }
      setSubmitted(true);
    } catch (err) {
      setSubmitError('Something went wrong, please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // ---- Render success state ----
  if (submitted) {
    return (
      <div className="feedback-card mt-4">
        <div className="feedback-success">
          <div className="feedback-success-icon">
            <i className="fas fa-check-circle"></i>
          </div>
          <h5 className="feedback-success-title">Thank you for your feedback!</h5>
          <p className="feedback-success-msg">Your response helps us improve our AI model.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="feedback-card mt-4">
      {/* Header */}
      <div className="feedback-header">
        <span className="feedback-icon">📝</span>
        <div>
          <h5 className="feedback-title">Help us improve</h5>
          <p className="feedback-subtitle">Rate the accuracy of this prediction</p>
        </div>
      </div>

      <div className="feedback-body">
        {/* Q1: Was prediction correct? */}
        <div className="feedback-question">
          <label className="feedback-label">
            <i className="fas fa-check-circle me-2 text-success"></i>
            Was this prediction correct?
          </label>
          <div className="feedback-btn-group">
            <button
              id="feedback-yes-btn"
              className={`feedback-choice-btn ${isCorrect === true ? 'active-yes' : ''}`}
              onClick={() => setIsCorrect(true)}
            >
              <i className="fas fa-thumbs-up me-1"></i> Yes
            </button>
            <button
              id="feedback-no-btn"
              className={`feedback-choice-btn ${isCorrect === false ? 'active-no' : ''}`}
              onClick={() => setIsCorrect(false)}
            >
              <i className="fas fa-thumbs-down me-1"></i> No
            </button>
          </div>
        </div>

        {/* Q2: Correct disease (only when No) */}
        {isCorrect === false && (
          <div className="feedback-question">
            <label className="feedback-label">
              <i className="fas fa-seedling me-2 text-primary"></i>
              Select the correct disease:
            </label>
            <select
              id="feedback-correct-disease"
              className="feedback-select"
              value={correctDisease}
              onChange={(e) => setCorrectDisease(e.target.value)}
            >
              <option value="">— Select correct disease —</option>
              {diseaseList.map((d, i) => (
                <option key={i} value={d}>
                  {d.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Q3: Star Rating */}
        <div className="feedback-question">
          <label className="feedback-label">
            <i className="fas fa-star me-2 text-warning"></i>
            Rate the treatment recommendation:
          </label>
          <div className="star-rating" id="feedback-star-rating">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                className={`star-btn ${star <= (hoveredStar || rating) ? 'star-active' : ''}`}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoveredStar(star)}
                onMouseLeave={() => setHoveredStar(0)}
                title={`${star} star${star > 1 ? 's' : ''}`}
              >
                <i className="fas fa-star"></i>
              </button>
            ))}
            {rating > 0 && (
              <span className="star-label">
                {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][rating]}
              </span>
            )}
          </div>
        </div>

        {/* Q4: Optional comments */}
        <div className="feedback-question">
          <label className="feedback-label">
            <i className="fas fa-comment me-2 text-secondary"></i>
            Additional comments <span className="text-muted">(optional)</span>:
          </label>
          <textarea
            id="feedback-comments"
            className="feedback-textarea"
            rows={3}
            placeholder="What went wrong? Any additional observations..."
            value={comments}
            onChange={(e) => setComments(e.target.value)}
          />
        </div>

        {/* Error message */}
        {submitError && (
          <div className="feedback-error">
            <i className="fas fa-exclamation-triangle me-2"></i>
            {submitError}
          </div>
        )}

        {/* Submit */}
        <div className="feedback-submit-row">
          <button
            id="feedback-submit-btn"
            className="feedback-submit-btn"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <>
                <span className="loading-spinner me-2"></span>
                Submitting...
              </>
            ) : (
              <>
                <i className="fas fa-paper-plane me-2"></i>
                Submit Feedback
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FeedbackForm;
