import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';

export default function FriendActivityFeed() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const navigate = useNavigate();
  const observer = useRef();

  const fetchActivities = async (pageNumber = 1) => {
    setLoading(true);
    try {
      const res = await api.get('/friends/activities', { params: { page: pageNumber } });
      const paginated = res.data;

      if (!paginated || !paginated.data) return;

      setActivities(prev =>
        pageNumber === 1 ? paginated.data : [...prev, ...paginated.data]
      );
      setPage(paginated.current_page);
      setLastPage(paginated.last_page);
    } catch (error) {
      console.error('Failed to fetch friend activities:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities(1);
  }, []);

  const lastActivityRef = useCallback(
    node => {
      if (loading) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver(entries => {
        if (entries[0].isIntersecting && page < lastPage) {
          fetchActivities(page + 1);
        }
      });
      if (node) observer.current.observe(node);
    },
    [loading, page, lastPage]
  );

  return (
    <section className="mt-24 mb-6 flex justify-center">
      <div className="w-full max-w-3xl bg-gray-100/60 dark:bg-white/5 border border-gray-200/10 dark:border-white/10 rounded-2xl shadow-xl p-6 xs:p-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-gray-900 dark:text-white text-xl md:text-2xl font-semibold tracking-tight">
            Friend Activity
          </h2>
        </div>

        {activities.length === 0 && loading ? (
          <div className="text-center py-8 text-gray-400 text-lg">Loading activities...</div>
        ) : activities.length === 0 ? (
          <div className="text-center py-8 text-gray-400 text-lg">No activities yet.</div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {activities.map((act, idx) => {
              const isLast = idx === activities.length - 1;
              return (
                <button
                  key={`${act.type}-${act.id}`}
                  ref={isLast ? lastActivityRef : null}
                  onClick={() => {
                    if (act.type === 'review') navigate(`/reviews/${act.id}`);
                    else navigate(`/forum/${act.id}`);
                  }}
                  className="w-full rounded-2xl border border-gray-200 dark:border-white/10 bg-white/70 dark:bg-gray-800/50 hover:bg-white/90 dark:hover:bg-gray-800/60 hover:border-gray-300 dark:hover:border-white/20 p-6 md:p-8 min-h-[180px] text-left transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-yellow-400/70"
                >
                  <div className="flex items-center justify-between mb-2 text-sm md:text-base text-gray-600 dark:text-gray-400">
                    <span>{new Date(act.created_at).toLocaleDateString()}</span>
                    <span className="capitalize">{act.type.replace('_', ' ')}</span>
                  </div>

                  <div className="text-gray-800 dark:text-gray-200 text-base md:text-lg line-clamp-4">
                    {/* Friend name and username */}
                    {act.user && (
                      <span className="font-semibold">
                        {act.user.name}
                        {act.user.username && (
                          <span className="text-gray-500 dark:text-gray-400 ml-2">
                            @{act.user.username}
                          </span>
                        )}
                      </span>
                    )}
                    <br />

                    {/* Content */}
                    {act.type === 'review' ? (
                      <>
                        {act.content || <i>No content</i>}<br />
                        <strong>Film:</strong> {act.film?.title || 'Unknown'} | <strong>Rating:</strong> {act.rating}
                      </>
                    ) : (
                      <>
                        {act.title && <><strong>{act.title}</strong><br /></>}
                        {act.content || <i>No content</i>}
                      </>
                    )}
                  </div>
                </button>
              );
            })}
            {loading && (
              <div className="text-center py-6 text-gray-400 col-span-full text-lg">
                Loading more...
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
