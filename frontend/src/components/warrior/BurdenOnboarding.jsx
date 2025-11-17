import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HeartPulse, Users, BookOpen, Briefcase, Globe, Check } from 'lucide-react';
import { FadeIn, StaggeredList, StaggeredItem } from '../animations';
import { warriorAPI, authAPI } from '../../services/api';
import { LoadingOverlay } from '../animations';

const BURDEN_AREAS = [
  {
    id: 'healing',
    label: 'Healing & Health',
    icon: HeartPulse,
    description: 'Physical and mental health challenges'
  },
  {
    id: 'family',
    label: 'Families & Relationships',
    icon: Users,
    description: 'Marriage, parenting, and relationships'
  },
  {
    id: 'spiritual',
    label: 'Spiritual Growth & Faith',
    icon: BookOpen,
    description: 'Faith struggles and spiritual journey'
  },
  {
    id: 'financial',
    label: 'Employment, Studies & Finances',
    icon: Briefcase,
    description: 'Career, education, and financial needs'
  },
  {
    id: 'global',
    label: 'Global & Community Issues',
    icon: Globe,
    description: 'World events and community concerns'
  }
];

export function BurdenOnboarding() {
  const navigate = useNavigate();
  const [selectedAreas, setSelectedAreas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const toggleArea = (areaId) => {
    setSelectedAreas(prev =>
      prev.includes(areaId)
        ? prev.filter(id => id !== areaId)
        : [...prev, areaId]
    );
  };

  const handleSubmit = async () => {
    if (selectedAreas.length === 0) return;

    setLoading(true);
    setError(null);

    try {
      // Get or create anonymous session
      const session = await authAPI.getSession();

      // Create warrior profile
      await warriorAPI.createProfile(selectedAreas);

      // Navigate to prayer feed
      navigate('/warrior/feed', {
        state: {
          sessionId: session.session_id,
          burdenAreas: selectedAreas
        }
      });
    } catch (err) {
      console.error('Failed to create profile:', err);
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen px-4 py-16"
      style={{ backgroundColor: 'var(--bg-primary)' }}
    >
      {loading && (
        <LoadingOverlay message="Setting up your prayer journey..." />
      )}

      <div className="max-w-3xl mx-auto">
        <FadeIn>
          <div className="text-center mb-12">
            <h1
              className="text-4xl md:text-5xl font-bold mb-4"
              style={{ color: 'var(--text-primary)' }}
            >
              Welcome, Prayer Warrior
            </h1>
            <p
              className="text-lg md:text-xl"
              style={{ color: 'var(--text-secondary)' }}
            >
              Which areas are you most passionate about praying for?
            </p>
            <p
              className="text-sm mt-2"
              style={{ color: 'var(--text-tertiary)' }}
            >
              Select one or more areas (you can change this later)
            </p>
          </div>
        </FadeIn>

        <StaggeredList className="space-y-4 mb-8">
          {BURDEN_AREAS.map((area) => {
            const isSelected = selectedAreas.includes(area.id);
            const Icon = area.icon;

            return (
              <StaggeredItem key={area.id}>
                <button
                  onClick={() => toggleArea(area.id)}
                  className="w-full p-6 rounded-2xl text-left transition-all duration-300 paper-texture"
                  style={{
                    backgroundColor: isSelected ? 'var(--accent-primary)' : 'var(--bg-secondary)',
                    border: `2px solid ${isSelected ? 'var(--accent-primary)' : 'var(--border)'}`,
                    transform: isSelected ? 'scale(1.02)' : 'scale(1)',
                    boxShadow: isSelected ? '0 8px 20px var(--shadow-lg)' : '0 2px 8px var(--shadow)'
                  }}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className="p-3 rounded-xl"
                      style={{
                        backgroundColor: isSelected ? 'rgba(255,255,255,0.2)' : 'var(--bg-primary)'
                      }}
                    >
                      <Icon
                        size={28}
                        style={{
                          color: isSelected ? '#FFFFFF' : 'var(--accent-primary)'
                        }}
                      />
                    </div>

                    <div className="flex-1">
                      <h3
                        className="text-xl font-bold mb-1"
                        style={{
                          color: isSelected ? '#FFFFFF' : 'var(--text-primary)'
                        }}
                      >
                        {area.label}
                      </h3>
                      <p
                        className="text-sm"
                        style={{
                          color: isSelected ? 'rgba(255,255,255,0.9)' : 'var(--text-secondary)'
                        }}
                      >
                        {area.description}
                      </p>
                    </div>

                    {isSelected && (
                      <div
                        className="flex-shrink-0 p-2 rounded-full"
                        style={{ backgroundColor: 'rgba(255,255,255,0.3)' }}
                      >
                        <Check size={20} color="#FFFFFF" strokeWidth={3} />
                      </div>
                    )}
                  </div>
                </button>
              </StaggeredItem>
            );
          })}
        </StaggeredList>

        {error && (
          <FadeIn>
            <div
              className="p-4 rounded-lg mb-4 text-center"
              style={{
                backgroundColor: 'var(--urgent-light)',
                color: 'var(--urgent)'
              }}
            >
              {error}
            </div>
          </FadeIn>
        )}

        <FadeIn delay={0.8}>
          <button
            onClick={handleSubmit}
            disabled={selectedAreas.length === 0 || loading}
            className="w-full py-4 rounded-xl font-bold text-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              backgroundColor: selectedAreas.length > 0 ? 'var(--accent-primary)' : 'var(--border)',
              color: selectedAreas.length > 0 ? '#FFFFFF' : 'var(--text-tertiary)',
              boxShadow: selectedAreas.length > 0 ? '0 4px 12px var(--shadow)' : 'none'
            }}
          >
            {selectedAreas.length === 0
              ? 'Select at least one area'
              : `Start Praying Now (${selectedAreas.length} ${selectedAreas.length === 1 ? 'area' : 'areas'})`
            }
          </button>
        </FadeIn>
      </div>
    </div>
  );
}
