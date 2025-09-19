import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import { useTheme } from '../context/ThemeContext';

export default function FriendActivityFeed() {
  const { theme } = useTheme();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const navigate = useNavigate();
  const perPage = 10; // number of activities per page

  const fetchActivities = async (pageNumber = 1) => {
    setLoading(true);
    try {
      const res = await api.get('/friends/activities', { params: { page: pageNumber, per_page: perPage } });
      const paginated = res.data;

      const activitiesArray = Array.isArray(paginated.data) ? paginated.data : [];

      setActivities(activitiesArray);
      setPage(paginated.current_page || 1);
      setLastPage(paginated.last_page || 1);
    } catch (error) {
      console.error('Failed to fetch friend activities:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities(1);
  }, []);

  const handlePrevPage = () => {
    if (page > 1) fetchActivities(page - 1);
  };

  const handleNextPage = () => {
    if (page < lastPage) fetchActivities(page + 1);
  };

  return (
    <section className={`min-h-screen transition-colors duration-300
      ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'} flex justify-center py-24`}
    >
      <div className={`w-full max-w-3xl rounded-2xl shadow-xl p-6 xs:p-8 border transition-colors duration-300
        ${theme === 'dark' ? 'bg-gray-800 border-white/10' : 'bg-white border-gray-200'}`}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className={`text-xl md:text-2xl font-semibold tracking-tight
            ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}
          >
            Friend Activity
          </h2>
        </div>

        {loading ? (
          <div className="text-center py-8 text-gray-400 text-lg">Loading activities...</div>
        ) : activities.length === 0 ? (
          <div className="text-center py-8 text-gray-400 text-lg">No activities yet.</div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6">
              {activities.map(act => (
                <button
                  key={`${act.type}-${act.id}`}
                  onClick={() => {
                    if (act.type === 'review') navigate(`/reviews/${act.id}`);
                    else navigate(`/forum/${act.id}`);
                  }}
                  className={`w-full rounded-2xl border p-6 md:p-8 min-h-[180px] text-left transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2
                    ${theme === 'dark'
                      ? 'bg-gray-800 border-white/10 hover:bg-gray-800/60 hover:border-white/20 focus:ring-yellow-400/70 text-gray-200'
                      : 'bg-white border-gray-200 hover:bg-gray-100 hover:border-gray-300 focus:ring-red-400/70 text-gray-900'
                    }`}
                >
                  <div className={`flex items-center justify-between mb-2 text-sm md:text-base
                    ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}
                  >
                    <span>{new Date(act.created_at).toLocaleDateString()}</span>
                    <span className="capitalize">{act.type.replace('_', ' ')}</span>
                  </div>

                  <div className={`text-base md:text-lg line-clamp-4
                    ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}
                  >
                    {act.user && (
                      <span className="font-semibold">
                        {act.user.name}
                        {act.user.username && (
                          <span className={`ml-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                            @{act.user.username}
                          </span>
                        )}
                      </span>
                    )}
                    <br />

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
              ))}
            </div>

            {/* Pagination */}
            {lastPage > 1 && (
              <div className="flex justify-center items-center gap-4 mt-8">
                <button
                  onClick={handlePrevPage}
                  disabled={page === 1}
                  className={`px-4 py-2 rounded-lg font-semibold transition border
                    ${page === 1
                      ? 'bg-gray-300 dark:bg-gray-700 text-gray-400 cursor-not-allowed border-gray-300 dark:border-gray-700'
                      : 'bg-red-500 hover:bg-red-600 text-white border-red-500'
                    }`}
                >
                  Previous
                </button>

                <span className={`font-medium ${theme === 'dark' ? 'text-gray-200' : 'text-gray-700'}`}>
                  Page {page} of {lastPage}
                </span>

                <button
                  onClick={handleNextPage}
                  disabled={page === lastPage}
                  className={`px-4 py-2 rounded-lg font-semibold transition border
                    ${page === lastPage
                      ? 'bg-gray-300 dark:bg-gray-700 text-gray-400 cursor-not-allowed border-gray-300 dark:border-gray-700'
                      : 'bg-red-500 hover:bg-red-600 text-white border-red-500'
                    }`}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
