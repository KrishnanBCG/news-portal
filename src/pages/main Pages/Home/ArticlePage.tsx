// ArticleModal.tsx
import axios from 'axios';
import React, { useState, useEffect } from 'react';

interface ArticleModalProps {
  article: any | null;

  onClose: () => void;
}

const ArticleModal: React.FC<ArticleModalProps> = ({ article, onClose }) => {

  const url = import.meta.env.VITE_API_URL;
  const [userDetails, setuserDetails] = useState<any>({});
  const [comments, setComments] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [commentText, setCommentText] = useState("");
  const [isAnimating, setIsAnimating] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editText, setEditText] = useState("");

  // ─── load comments when article opens ────────────────────────────
  useEffect(() => {
    if (article?.id) {
      loadComments(article.id);
    }

    const raw = localStorage.getItem('userDetails');
    const userDetails = JSON.parse(raw ?? '{}');
    setuserDetails(userDetails);

  }, [article]);

  const loadComments = (articleId: number) => {
    axios.get(`${url}/command/GetByArticle/${articleId}`)
      .then(res => setComments(res.data.data ?? []))
      .catch(() => { });
  };

  useEffect(() => {
    if (article) {
      setIsAnimating(true);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [article]);

  const handleClose = () => {
    setIsAnimating(false);
    setTimeout(() => {
      onClose();
    }, 200);
  };

  // ─── Create ───────────────────────────────────────────────────────
  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    const newComment = {
      articleId: article.id,
      name: userDetails?.fullName ? userDetails.fullName : name.trim(),
      content: commentText.trim(),
      userId: userDetails?.id ?? 0
    };

    axios.post(`${url}/command/Create`, newComment)
      .then(res => {
        setComments(res.data.data ?? []);  // ✅ use API response directly
        setName("");
        setCommentText("");
      })
      .catch(() => { });
  };

  // ─── Update ───────────────────────────────────────────────────────
  const handleUpdateComment = (id: number) => {
    if (!editText.trim()) return;

    axios.put(`${url}/command/Update/${id}`, { content: editText.trim() })
      .then(res => {
        setComments(res.data.data ?? []);
        setEditId(null);
        setEditText("");
      })
      .catch(() => { });
  };

  // ─── Delete ───────────────────────────────────────────────────────
  const handleDeleteComment = (id: number) => {
    axios.delete(`${url}/command/Delete/${id}`)
      .then(res => setComments(res.data.data ?? []))
      .catch(() => { });
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  };

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && article) {
        handleClose();
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [article]);

  if (!article) return null;

  const categoryColors: { [key: string]: string } = {
    "WORLD AFFAIRS": "bg-blue-600",
    "TECHNOLOGY": "bg-purple-600",
    "HEALTH": "bg-green-600",
    "SPORTS": "bg-orange-600"
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center transition-all duration-300 ${isAnimating ? 'opacity-100' : 'opacity-0'}`}
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
      onClick={handleBackdropClick}
    >
      <div
        className={`bg-white rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto relative transition-all duration-300 ${isAnimating ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}
      >
        <button
          onClick={handleClose}
          className="sticky top-4 right-4 float-right z-10 bg-white rounded-full p-2 shadow-md hover:bg-gray-100 transition-colors"
        >
          <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="clear-both px-6 md:px-8 py-6">
          <div className={`inline-block ${categoryColors[article.category] || 'bg-gray-600'} text-white text-xs font-bold px-3 py-1 rounded mb-4`}>
            {article.category}
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 leading-tight">
            {article.title}
          </h1>

          <div className="flex items-center gap-2 text-gray-500 mb-6 pb-4 border-b border-gray-200">
            <span className="font-medium">{article.author}</span>
            <span>•</span>
            <span>{article.date}</span>
          </div>

          <img
            src={article.image}
            alt={article.title}
            className="w-full rounded-lg shadow-md mb-8"
          />

          <div className="prose prose-lg max-w-none mb-12">
            <p className="text-xl text-gray-700 leading-relaxed mb-4 font-medium">
              {article.summary}
            </p>
            {article.content.split('\n\n').map((paragraph: string, idx: number) => (
              <p key={idx} className="text-gray-600 leading-relaxed mb-4">
                {paragraph}
              </p>
            ))}
          </div>

          {/* ─── Comments Section ─────────────────────────────────── */}
          <div className="border-t border-gray-200 pt-8 mt-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Comments ({comments.length})
            </h2>

            {/* Comment Form */}
            <form onSubmit={handleSubmitComment} className="bg-gray-50 rounded-lg p-6 mb-8">
              {!userDetails?.fullName && (
                <div className="mb-4">
                  <label htmlFor="modal-name" className="block text-sm font-medium text-gray-700 mb-1">
                    Your name
                  </label>
                  <input
                    type="text"
                    id="modal-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition bg-white"
                    placeholder="Enter your name"
                    required
                  />
                </div>
              )}
              <div className="mb-4">
                <label htmlFor="modal-comment" className="block text-sm font-medium text-gray-700 mb-1">
                  Share your thoughts on this article...
                </label>
                <textarea
                  id="modal-comment"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition bg-white"
                  placeholder="Write your comment here..."
                  required
                />
              </div>
              <button
                type="submit"
                className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors font-medium"
              >
                Post Comment
              </button>
            </form>

            {/* Comment List */}
            <div className="space-y-4">
              {comments.length === 0 && (
                <p className="text-center text-gray-400 text-sm py-6">
                  No comments yet. Be the first to share your thoughts!
                </p>
              )}
              {comments.map((comment: any) => (
                <div key={comment.id} className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-gray-900">{comment.name}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-400">
                        {new Date(comment.createdDate).toLocaleDateString('en-US', {
                          month: 'short', day: 'numeric', year: 'numeric'
                        })}
                      </span>
                      {/* edit / delete only for comment owner */}
                      {userDetails?.id === comment.userId && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => { setEditId(comment.id); setEditText(comment.content); }}
                            className="text-xs text-blue-500 hover:text-blue-700 transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteComment(comment.id)}
                            className="text-xs text-red-500 hover:text-red-700 transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* inline edit */}
                  {editId === comment.id ? (
                    <div>
                      <textarea
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none transition bg-white text-sm mb-2"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleUpdateComment(comment.id)}
                          className="text-xs bg-red-600 text-white px-4 py-1.5 rounded-lg hover:bg-red-700 transition-colors"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => { setEditId(null); setEditText(""); }}
                          className="text-xs border border-gray-300 text-gray-600 px-4 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-gray-600">{comment.content}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArticleModal;