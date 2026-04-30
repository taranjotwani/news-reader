'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUser } from 'aws-amplify/auth';
import { newsService } from '@/lib/news-service';

export default function SubmitNewsPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Get current authenticated user
      const user = await getCurrentUser();

      // Validate form
      if (!formData.title.trim() || !formData.description.trim()) {
        setError('Title and description are required');
        setLoading(false);
        return;
      }

      // Call the news submission service
      const result = await newsService.submitNews({
        title: formData.title.trim(),
        description: formData.description.trim(),
        authorId: user.userId,
        authorEmail: user.signInDetails?.loginId,
      });

      if (result.success) {
        setSuccess(true);
        setFormData({ title: '', description: '' });
        // Redirect after 2 seconds
        setTimeout(() => {
          router.push('/author/submit');
        }, 2000);
      } else {
        setError(result.error || 'Failed to submit news');
      }
    } catch (err) {
      console.error('Submission error:', err);
      if (err.message.includes('NotAuthorizedException')) {
        setError('You must be logged in to submit news');
        router.push('/login');
      } else {
        setError(err.message || 'An error occurred while submitting the news');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Submit News</h1>
          <p className="text-gray-600 mb-8">Share your story with our readers</p>

          {success && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-800 font-medium">✓ News submitted successfully! Redirecting...</p>
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800 font-medium">✗ {error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                News Title
              </label>
              <input
                id="title"
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter the news title"
                maxLength={200}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                disabled={loading}
              />
              <p className="text-xs text-gray-500 mt-1">{formData.title.length}/200</p>
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                News Description
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Enter the full news description"
                maxLength={5000}
                rows={8}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                disabled={loading}
              />
              <p className="text-xs text-gray-500 mt-1">{formData.description.length}/5000</p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-2 px-4 rounded-lg transition duration-200"
            >
              {loading ? 'Submitting...' : 'Submit News'}
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-gray-200">
            <p className="text-sm text-gray-600">
              Want to read news?{' '}
              <a href="/reader" className="text-blue-600 hover:text-blue-700 font-medium">
                Visit the news feed
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
