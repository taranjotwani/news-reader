'use client';

import { useState, useEffect } from 'react';
import { newsService } from '@/lib/news-service';

export default function ReaderPage() {
  const [newsList, setNewsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedNews, setSelectedNews] = useState(null);

  useEffect(() => {
    fetchNews();
  }, []);

  const fetchNews = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await newsService.getNews();
      if (result.success && Array.isArray(result.news)) {
        // Sort news by date (most recent first)
        const sortedNews = result.news.sort((a, b) => {
          const dateA = new Date(a.createdAt || 0);
          const dateB = new Date(b.createdAt || 0);
          return dateB - dateA;
        });
        setNewsList(sortedNews);
      } else {
        setError(result.error || 'Failed to load news');
      }
    } catch (err) {
      console.error('Fetch error:', err);
      setError(err.message || 'An error occurred while loading news');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown date';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <h1 className="text-4xl font-bold text-gray-900">News Feed</h1>
          <p className="text-gray-600 mt-2">Latest news from our community</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Action Buttons */}
        <div className="mb-8 flex gap-4">
          <button
            onClick={fetchNews}
            disabled={loading}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition"
          >
            {loading ? 'Loading...' : 'Refresh'}
          </button>
          <a
            href="/author/submit"
            className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition inline-block"
          >
            Submit News
          </a>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 font-medium">✗ {error}</p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-lg shadow p-6 animate-pulse">
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-5/6"></div>
              </div>
            ))}
          </div>
        )}

        {/* News List */}
        {!loading && newsList.length > 0 && (
          <div className="space-y-4">
            {newsList.map((news) => (
              <article
                key={news.id || news.newsId}
                className="bg-white rounded-lg shadow hover:shadow-lg transition cursor-pointer p-6"
                onClick={() => setSelectedNews(news)}
              >
                <div className="flex justify-between items-start mb-2">
                  <h2 className="text-2xl font-bold text-gray-900 flex-1 pr-4">{news.title}</h2>
                </div>
                <p className="text-sm text-gray-500 mb-3">
                  By {news.authorEmail || 'Anonymous'} • {formatDate(news.createdAt)}
                </p>
                <p className="text-gray-700 line-clamp-3">{news.description}</p>
                <button className="mt-4 text-blue-600 hover:text-blue-700 font-medium text-sm">
                  Read More →
                </button>
              </article>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && newsList.length === 0 && !error && (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg mb-4">No news available yet</p>
            <a
              href="/author/submit"
              className="inline-block px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition"
            >
              Be the first to submit news
            </a>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedNews && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          onClick={() => setSelectedNews(null)}
        >
          <div
            className="bg-white rounded-lg max-w-2xl w-full max-h-96 overflow-y-auto p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-3xl font-bold text-gray-900 mb-4">{selectedNews.title}</h2>
            <p className="text-sm text-gray-500 mb-6">
              By {selectedNews.authorEmail || 'Anonymous'} • {formatDate(selectedNews.createdAt)}
            </p>
            <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{selectedNews.description}</p>
            <button
              onClick={() => setSelectedNews(null)}
              className="mt-8 w-full px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-900 font-medium rounded-lg transition"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
