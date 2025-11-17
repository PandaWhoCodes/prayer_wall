import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageTransition, FadeIn, StaggeredList, StaggeredItem, LoadingOverlay } from '../animations';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { seekerAPI } from '../../services/api';

const FEELING_LEVELS = [
  { id: 'desperate', label: 'Desperate', emoji: '❗', description: 'I need help urgently' },
  { id: 'dejected', label: 'Dejected', emoji: '😔', description: 'Feeling very discouraged' },
  { id: 'disappointed', label: 'Disappointed', emoji: '😞', description: 'Things aren\'t going well' },
  { id: 'low', label: 'Low', emoji: '😕', description: 'Could use some prayer' }
];

const BURDEN_AREAS = [
  { id: 'healing', label: 'Healing & Health', emoji: '💊' },
  { id: 'family', label: 'Families & Relationships', emoji: '👨‍👩‍👧‍👦' },
  { id: 'spiritual', label: 'Spiritual Growth & Faith', emoji: '✝️' },
  { id: 'financial', label: 'Employment, Studies & Finances', emoji: '💼' },
  { id: 'global', label: 'Global & Community Issues', emoji: '🌍' }
];

const STRUGGLE_WITH = [
  { id: 'self', label: 'Myself', emoji: '🙋' },
  { id: 'spouse', label: 'My Spouse', emoji: '💑' },
  { id: 'parents', label: 'My Parents', emoji: '👴👵' },
  { id: 'children', label: 'My Children', emoji: '👶' },
  { id: 'others', label: 'Someone Else', emoji: '👥' }
];

export function SeekerQuestionnaire() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    feeling_level: '',
    burden_area: '',
    struggle_with: '',
    details: '',
    is_anonymous: true,
    name: '',
    church_name: ''
  });

  const [generatedRequest, setGeneratedRequest] = useState(null);

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const nextStep = () => {
    setStep(step + 1);
    setError(null);
  };

  const prevStep = () => {
    setStep(step - 1);
    setError(null);
  };

  const handleGeneratePreview = async () => {
    if (formData.details.trim().length < 50) {
      setError('Please provide at least 50 characters to help us understand your prayer request.');
      return;
    }

    if (!formData.is_anonymous && !formData.name.trim()) {
      setError('Please enter your name to submit a non-anonymous prayer request.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      console.log('📤 Sending prayer request data:', {
        ...formData,
        is_anonymous: formData.is_anonymous,
        name: formData.name,
      });

      const result = await seekerAPI.generateRequest(formData);

      console.log('📥 Received generated request:', {
        name: result.name,
        is_anonymous: result.is_anonymous,
      });

      setGeneratedRequest(result);
      nextStep();
    } catch (err) {
      console.error('Failed to generate prayer request:', err);
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await seekerAPI.submitRequest(generatedRequest);
      // Navigate to success page or public prayer page
      navigate(`/p/${result.short_code}`, { state: { justSubmitted: true } });
    } catch (err) {
      console.error('Failed to submit prayer request:', err);
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen px-4 py-8"
      style={{ backgroundColor: 'var(--bg-primary)' }}
    >
      {loading && (
        <LoadingOverlay
          message={
            step === 4
              ? '🙏 Crafting your prayer request...'
              : 'Submitting your request...'
          }
        />
      )}

      <div className="max-w-2xl mx-auto">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={() => step === 1 ? navigate('/') : prevStep()}
              className="flex items-center gap-1 text-sm font-medium hover:opacity-70 transition-opacity"
              style={{ color: 'var(--text-secondary)' }}
            >
              <ArrowLeft size={16} />
              Back
            </button>
            <span
              className="text-sm font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              Step {step} of 5
            </span>
          </div>
          <div
            className="h-2 rounded-full overflow-hidden"
            style={{ backgroundColor: 'var(--bg-secondary)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                backgroundColor: 'var(--accent-primary)',
                width: `${(step / 5) * 100}%`
              }}
            />
          </div>
        </div>

        {/* Step 1: Feeling Level */}
        {step === 1 && (
          <PageTransition pageKey={1}>
            <FadeIn>
              <h2
                className="text-3xl font-bold mb-3 text-center"
                style={{ color: 'var(--text-primary)' }}
              >
                How are you feeling right now?
              </h2>
              <p
                className="text-center mb-8"
                style={{ color: 'var(--text-secondary)' }}
              >
                This helps us understand the urgency of your prayer request
              </p>
            </FadeIn>

            <StaggeredList className="space-y-3">
              {FEELING_LEVELS.map((level) => (
                <StaggeredItem key={level.id}>
                  <button
                    onClick={() => {
                      updateField('feeling_level', level.id);
                      nextStep();
                    }}
                    className="w-full p-6 rounded-xl text-left transition-all duration-300 paper-texture"
                    style={{
                      backgroundColor: formData.feeling_level === level.id
                        ? 'var(--accent-primary)'
                        : 'var(--bg-secondary)',
                      border: `2px solid ${formData.feeling_level === level.id ? 'var(--accent-primary)' : 'var(--border)'}`,
                      transform: formData.feeling_level === level.id ? 'scale(1.02)' : 'scale(1)'
                    }}
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-4xl">{level.emoji}</span>
                      <div className="flex-1">
                        <h3
                          className="text-xl font-bold mb-1"
                          style={{
                            color: formData.feeling_level === level.id ? '#FFFFFF' : 'var(--text-primary)'
                          }}
                        >
                          {level.label}
                        </h3>
                        <p
                          className="text-sm"
                          style={{
                            color: formData.feeling_level === level.id
                              ? 'rgba(255,255,255,0.9)'
                              : 'var(--text-secondary)'
                          }}
                        >
                          {level.description}
                        </p>
                      </div>
                    </div>
                  </button>
                </StaggeredItem>
              ))}
            </StaggeredList>
          </PageTransition>
        )}

        {/* Step 2: Burden Area */}
        {step === 2 && (
          <PageTransition pageKey={2}>
            <FadeIn>
              <h2
                className="text-3xl font-bold mb-3 text-center"
                style={{ color: 'var(--text-primary)' }}
              >
                What area do you need prayer for?
              </h2>
              <p
                className="text-center mb-8"
                style={{ color: 'var(--text-secondary)' }}
              >
                Choose the category that best fits your situation
              </p>
            </FadeIn>

            <StaggeredList className="space-y-3">
              {BURDEN_AREAS.map((area) => (
                <StaggeredItem key={area.id}>
                  <button
                    onClick={() => {
                      updateField('burden_area', area.id);
                      nextStep();
                    }}
                    className="w-full p-6 rounded-xl text-left transition-all duration-300 paper-texture"
                    style={{
                      backgroundColor: 'var(--bg-secondary)',
                      border: '2px solid var(--border)'
                    }}
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-3xl">{area.emoji}</span>
                      <h3
                        className="text-xl font-semibold"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {area.label}
                      </h3>
                    </div>
                  </button>
                </StaggeredItem>
              ))}
            </StaggeredList>
          </PageTransition>
        )}

        {/* Step 3: Who is struggling */}
        {step === 3 && (
          <PageTransition pageKey={3}>
            <FadeIn>
              <h2
                className="text-3xl font-bold mb-3 text-center"
                style={{ color: 'var(--text-primary)' }}
              >
                Who is this prayer request for?
              </h2>
              <p
                className="text-center mb-8"
                style={{ color: 'var(--text-secondary)' }}
              >
                Help us understand who needs prayer
              </p>
            </FadeIn>

            <StaggeredList className="space-y-3">
              {STRUGGLE_WITH.map((person) => (
                <StaggeredItem key={person.id}>
                  <button
                    onClick={() => {
                      updateField('struggle_with', person.id);
                      nextStep();
                    }}
                    className="w-full p-6 rounded-xl text-left transition-all duration-300 paper-texture"
                    style={{
                      backgroundColor: 'var(--bg-secondary)',
                      border: '2px solid var(--border)'
                    }}
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-3xl">{person.emoji}</span>
                      <h3
                        className="text-xl font-semibold"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {person.label}
                      </h3>
                    </div>
                  </button>
                </StaggeredItem>
              ))}
            </StaggeredList>
          </PageTransition>
        )}

        {/* Step 4: Details */}
        {step === 4 && (
          <PageTransition pageKey={4}>
            <FadeIn>
              <h2
                className="text-3xl font-bold mb-3 text-center"
                style={{ color: 'var(--text-primary)' }}
              >
                Tell us more about your situation
              </h2>
              <p
                className="text-center mb-8"
                style={{ color: 'var(--text-secondary)' }}
              >
                Share what's on your heart (50-500 characters)
              </p>
            </FadeIn>

            <div className="space-y-6">
              <textarea
                value={formData.details}
                onChange={(e) => updateField('details', e.target.value)}
                placeholder="Share your prayer request here. Be as specific or general as you're comfortable with..."
                className="w-full p-4 rounded-xl resize-none focus:outline-none focus:ring-2 transition-all"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  border: '2px solid var(--border)',
                  color: 'var(--text-primary)',
                  minHeight: '200px'
                }}
                maxLength={500}
                autoFocus
              />
              <div className="flex justify-between items-center">
                <p
                  className="text-sm"
                  style={{ color: 'var(--text-tertiary)' }}
                >
                  {formData.details.length}/500 characters
                  {formData.details.length < 50 && ` (${50 - formData.details.length} more needed)`}
                </p>
              </div>

              {/* Anonymous Toggle */}
              <div
                className="flex items-center justify-between p-4 rounded-xl"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  border: '1px solid var(--border)'
                }}
              >
                <div>
                  <h4
                    className="font-semibold mb-1"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    Submit Anonymously
                  </h4>
                  <p
                    className="text-sm"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Your details will be kept private
                  </p>
                </div>
                <button
                  onClick={() => updateField('is_anonymous', !formData.is_anonymous)}
                  className="relative w-14 h-8 rounded-full transition-colors duration-300"
                  style={{
                    backgroundColor: formData.is_anonymous ? 'var(--accent-primary)' : 'var(--border)'
                  }}
                  aria-label={formData.is_anonymous ? 'Anonymous submission enabled' : 'Anonymous submission disabled'}
                >
                  <div
                    className="absolute top-1 w-6 h-6 rounded-full bg-white transition-transform duration-300"
                    style={{
                      transform: formData.is_anonymous ? 'translateX(24px)' : 'translateX(4px)'
                    }}
                  />
                </button>
              </div>

              {/* Name & Church Name (only if not anonymous) */}
              {!formData.is_anonymous && (
                <div className="space-y-4">
                  <div>
                    <label
                      className="block text-sm font-medium mb-2"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Your Name (required)
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => updateField('name', e.target.value)}
                      placeholder="Enter your name"
                      className="w-full p-3 rounded-lg focus:outline-none focus:ring-2 transition-all"
                      style={{
                        backgroundColor: 'var(--bg-secondary)',
                        border: '2px solid var(--border)',
                        color: 'var(--text-primary)'
                      }}
                    />
                  </div>

                  <div>
                    <label
                      className="block text-sm font-medium mb-2"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Church Name (optional)
                    </label>
                    <input
                      type="text"
                      value={formData.church_name}
                      onChange={(e) => updateField('church_name', e.target.value)}
                      placeholder="e.g., Grace Community Church"
                      className="w-full p-3 rounded-lg focus:outline-none focus:ring-2 transition-all"
                      style={{
                        backgroundColor: 'var(--bg-secondary)',
                        border: '2px solid var(--border)',
                        color: 'var(--text-primary)'
                      }}
                    />
                  </div>
                </div>
              )}

              {error && (
                <div
                  className="p-4 rounded-lg text-center"
                  style={{
                    backgroundColor: 'var(--urgent-light)',
                    color: 'var(--urgent)'
                  }}
                >
                  {error}
                </div>
              )}

              <button
                onClick={handleGeneratePreview}
                disabled={
                  formData.details.trim().length < 50 ||
                  (!formData.is_anonymous && !formData.name.trim()) ||
                  loading
                }
                className="w-full py-4 rounded-xl font-bold text-lg text-white flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: (
                    formData.details.trim().length >= 50 &&
                    (formData.is_anonymous || formData.name.trim())
                  )
                    ? 'var(--accent-primary)'
                    : 'var(--border)'
                }}
              >
                Preview Prayer Request
                <ArrowRight size={20} />
              </button>
            </div>
          </PageTransition>
        )}

        {/* Step 5: Review & Submit */}
        {step === 5 && generatedRequest && (
          <PageTransition pageKey={5}>
            <FadeIn>
              <h2
                className="text-3xl font-bold mb-3 text-center"
                style={{ color: 'var(--text-primary)' }}
              >
                Review Your Prayer Request
              </h2>
              <p
                className="text-center mb-8"
                style={{ color: 'var(--text-secondary)' }}
              >
                This is how prayer warriors will see your request
              </p>
            </FadeIn>

            <div
              className="p-8 rounded-2xl mb-6 paper-texture"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                border: '2px solid var(--border)'
              }}
            >
              <h3
                className="text-2xl font-bold mb-4"
                style={{ color: 'var(--text-primary)' }}
              >
                {generatedRequest.name || 'Anonymous'}
              </h3>
              <p
                className="text-lg leading-relaxed mb-4"
                style={{ color: 'var(--text-secondary)' }}
              >
                {generatedRequest.generated_text}
              </p>
              <span
                className="inline-block px-4 py-2 rounded-full text-sm font-medium text-white"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                #{generatedRequest.burden_area}
              </span>
            </div>

            {error && (
              <div
                className="p-4 rounded-lg text-center mb-6"
                style={{
                  backgroundColor: 'var(--urgent-light)',
                  color: 'var(--urgent)'
                }}
              >
                {error}
              </div>
            )}

            <div className="space-y-3">
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full py-4 rounded-xl font-bold text-lg text-white disabled:opacity-50"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                {loading ? 'Submitting...' : 'Submit Prayer Request'}
              </button>

              <button
                onClick={prevStep}
                className="w-full py-3 rounded-xl font-semibold"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border)'
                }}
              >
                Edit Details
              </button>
            </div>
          </PageTransition>
        )}
      </div>
    </div>
  );
}
