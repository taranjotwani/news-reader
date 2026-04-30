/**
 * News Service
 * Handles all communication with the backend news API
 * 
 * API Endpoints (create these in AWS Lambda):
 * - POST   /news/submit    - Submit new news
 * - GET    /news           - Get all news
 * 
 * DynamoDB Table: 'news-table'
 * - PK: id (UUID)
 * - SK: createdAt (timestamp)
 * - Attributes: title, description, authorId, authorEmail, createdAt, updatedAt
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_NEWS_API_URL || 'https://api.example.com';

export const newsService = {
  /**
   * Submit news article
   * @param {Object} newsData - { title, description, authorId, authorEmail }
   * @returns {Promise<{success: boolean, error?: string, newsId?: string}>}
   */
  async submitNews(newsData) {
    try {
      const response = await fetch(`${API_BASE_URL}/news/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: newsData.title,
          description: newsData.description,
          authorId: newsData.authorId,
          authorEmail: newsData.authorEmail,
          createdAt: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        return {
          success: false,
          error: errorData.message || 'Failed to submit news',
        };
      }

      const data = await response.json();
      return {
        success: true,
        newsId: data.id || data.newsId,
      };
    } catch (error) {
      console.error('Error submitting news:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  },

  /**
   * Get all news articles
   * @returns {Promise<{success: boolean, news?: Array, error?: string}>}
   */
  async getNews() {
    try {
      const response = await fetch(`${API_BASE_URL}/news`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        return {
          success: false,
          error: errorData.message || 'Failed to fetch news',
          news: [],
        };
      }

      const data = await response.json();
      let newsItems = [];
      
      if (data.body) {
        const items = typeof data.body === 'string' ? JSON.parse(data.body) : data.body;
        newsItems = Array.isArray(items.news) ? items.news : [];
      } else if (data.news) {
        newsItems = Array.isArray(data.news) ? data.news : [];
      }
      
      return {
        success: true,
        news: newsItems,
      };
    } catch (error) {
      console.error('Error fetching news:', error);
      return {
        success: false,
        error: error.message,
        news: [],
      };
    }
  },

  /**
   * Get a specific news article by ID
   * @param {string} newsId - The news article ID
   * @returns {Promise<{success: boolean, news?: Object, error?: string}>}
   */
  async getNewsById(newsId) {
    try {
      const response = await fetch(`${API_BASE_URL}/news/${newsId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        return {
          success: false,
          error: errorData.message || 'Failed to fetch news',
        };
      }

      const data = await response.json();
      return {
        success: true,
        news: data,
      };
    } catch (error) {
      console.error('Error fetching news:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  },

  /**
   * Delete a news article (admin/author only)
   * @param {string} newsId - The news article ID
   * @param {string} authorId - The author ID (for verification)
   * @returns {Promise<{success: boolean, error?: string}>}
   */
  async deleteNews(newsId, authorId) {
    try {
      const response = await fetch(`${API_BASE_URL}/news/${newsId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          authorId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        return {
          success: false,
          error: errorData.message || 'Failed to delete news',
        };
      }

      return {
        success: true,
      };
    } catch (error) {
      console.error('Error deleting news:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  },
};
