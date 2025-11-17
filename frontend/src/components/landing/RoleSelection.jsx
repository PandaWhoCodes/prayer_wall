import { useNavigate } from 'react-router-dom';
import { Heart, HandHeart } from 'lucide-react';
import { motion } from 'framer-motion';
import { FadeIn } from '../animations';

export function RoleSelection({ stats }) {
  const navigate = useNavigate();

  const roles = [
    {
      title: 'Start Praying',
      description: `Join ${stats?.total_warriors || 0} prayer warriors`,
      icon: Heart,
      path: '/warrior/onboard',
      color: 'var(--accent-primary)',
      bgColor: 'var(--bg-secondary)'
    },
    {
      title: 'Submit Prayer Request',
      description: `${stats?.active_requests || 0} people waiting for prayer`,
      icon: HandHeart,
      path: '/seeker/submit',
      color: 'var(--urgent)',
      bgColor: 'var(--urgent-light)'
    }
  ];

  return (
    <div className="py-16 px-4">
      <div className="max-w-5xl mx-auto">
        <FadeIn direction="up" delay={0.8}>
          <h2
            className="text-3xl font-bold text-center mb-12"
            style={{ color: 'var(--text-primary)' }}
          >
            How Can We Serve You Today?
          </h2>
        </FadeIn>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {roles.map((role, index) => (
            <FadeIn
              key={role.title}
              direction="up"
              delay={1 + index * 0.15}
            >
              <motion.button
                onClick={() => navigate(role.path)}
                className="w-full p-8 rounded-2xl text-left paper-texture transition-all duration-300"
                style={{
                  backgroundColor: role.bgColor,
                  border: '2px solid var(--border)'
                }}
                whileHover={{
                  scale: 1.02,
                  boxShadow: '0 10px 30px var(--shadow-lg)',
                  borderColor: role.color
                }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="flex items-start gap-4">
                  <div
                    className="p-4 rounded-xl"
                    style={{ backgroundColor: 'var(--bg-primary)' }}
                  >
                    <role.icon
                      size={32}
                      style={{ color: role.color }}
                    />
                  </div>

                  <div className="flex-1">
                    <h3
                      className="text-2xl font-bold mb-2"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {role.title}
                    </h3>
                    <p
                      className="text-lg"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {role.description}
                    </p>
                  </div>

                  <motion.div
                    className="flex items-center"
                    initial={{ x: 0 }}
                    whileHover={{ x: 5 }}
                    transition={{ duration: 0.2 }}
                  >
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ color: role.color }}
                    >
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </motion.div>
                </div>
              </motion.button>
            </FadeIn>
          ))}
        </div>
      </div>
    </div>
  );
}
