import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import {
  PlusIcon,
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  TagIcon,
  FolderIcon,
  XMarkIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  FunnelIcon,
  BookOpenIcon,
} from '@heroicons/react/24/outline';
import { knowledgeAPI } from '../../services/api';
import {
  fetchKnowledgePostsStart,
  fetchKnowledgePostsSuccess,
  fetchKnowledgePostsFailure,
  fetchKnowledgePostStart,
  fetchKnowledgePostSuccess,
  fetchKnowledgePostFailure,
  createKnowledgePostStart,
  createKnowledgePostSuccess,
  createKnowledgePostFailure,
  updateKnowledgePostStart,
  updateKnowledgePostSuccess,
  updateKnowledgePostFailure,
  deleteKnowledgePostStart,
  deleteKnowledgePostSuccess,
  deleteKnowledgePostFailure,
  fetchCategoriesStart,
  fetchCategoriesSuccess,
  fetchCategoriesFailure,
  fetchTagsStart,
  fetchTagsSuccess,
  fetchTagsFailure,
  setSearchQuery,
  setSelectedCategory,
  clearKnowledgeError,
} from '../../store/slices/knowledgeSlice';
import { addNotification } from '../../store/slices/notificationSlice';

const Knowledge = () => {
  const dispatch = useDispatch();
  const {
    knowledgePosts,
    currentPost,
    categories,
    tags,
    isLoading,
    searchQuery,
    selectedCategory,
  } = useSelector(state => state.knowledge);
  const { user } = useSelector(state => state.auth);
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPostDetail, setShowPostDetail] = useState(false);
  const [expandedPost, setExpandedPost] = useState(null);
  const [tagInput, setTagInput] = useState('');
  const [postTags, setPostTags] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm();

  // Fetch knowledge posts, categories, and tags on component mount
  useEffect(() => {
    fetchKnowledgePosts();
    fetchCategories();
    fetchTags();
  }, [searchQuery, selectedCategory]);

  const fetchKnowledgePosts = async () => {
    try {
      dispatch(fetchKnowledgePostsStart());
      const params = {};
      if (searchQuery) params.search = searchQuery;
      if (selectedCategory) params.category = selectedCategory;
      
      const response = await knowledgeAPI.getAll(params);
      dispatch(fetchKnowledgePostsSuccess(response));
    } catch (error) {
      dispatch(fetchKnowledgePostsFailure(error.message));
    }
  };

  const fetchKnowledgePost = async (postId) => {
    try {
      dispatch(fetchKnowledgePostStart());
      const response = await knowledgeAPI.getById(postId);
      dispatch(fetchKnowledgePostSuccess(response));
      setShowPostDetail(true);
    } catch (error) {
      dispatch(fetchKnowledgePostFailure(error.message));
    }
  };

  const fetchCategories = async () => {
    try {
      dispatch(fetchCategoriesStart());
      const response = await knowledgeAPI.getCategories();
      dispatch(fetchCategoriesSuccess(response));
    } catch (error) {
      dispatch(fetchCategoriesFailure(error.message));
    }
  };

  const fetchTags = async () => {
    try {
      dispatch(fetchTagsStart());
      const response = await knowledgeAPI.getTags();
      dispatch(fetchTagsSuccess(response));
    } catch (error) {
      dispatch(fetchTagsFailure(error.message));
    }
  };

  const handleCreatePost = async (data) => {
    try {
      dispatch(createKnowledgePostStart());
      const postData = {
        ...data,
        tags: postTags,
      };
      
      const response = await knowledgeAPI.create(postData);
      dispatch(createKnowledgePostSuccess(response));
      
      // Reset form and close modal
      reset();
      setPostTags([]);
      setTagInput('');
      setShowAddModal(false);
      
      // Show success notification
      dispatch(addNotification({
        title: 'Knowledge Post Created',
        content: `Knowledge post "${response.title}" has been created successfully`,
        type: 'ANNOUNCEMENT',
        userId: user.id,
      }));
      
      // Send notifications to all users
      // In a real app, you might want to send this to specific users or roles
    } catch (error) {
      dispatch(createKnowledgePostFailure(error.message));
    }
  };

  const handleUpdatePost = async (data) => {
    try {
      dispatch(updateKnowledgePostStart());
      const postData = {
        ...data,
        tags: postTags,
      };
      
      const response = await knowledgeAPI.update(currentPost.id, postData);
      dispatch(updateKnowledgePostSuccess(response));
      
      // Reset form and close modal
      reset();
      setPostTags([]);
      setTagInput('');
      setShowEditModal(false);
      // setCurrentPost(null);
      
      // Show success notification
      dispatch(addNotification({
        title: 'Knowledge Post Updated',
        content: `Knowledge post "${response.title}" has been updated successfully`,
        type: 'ANNOUNCEMENT',
        userId: user.id,
      }));
    } catch (error) {
      dispatch(updateKnowledgePostFailure(error.message));
    }
  };

  const handleDeletePost = async (postId) => {
    if (window.confirm('Are you sure you want to delete this knowledge post?')) {
      try {
        dispatch(deleteKnowledgePostStart());
        await knowledgeAPI.delete(postId);
        dispatch(deleteKnowledgePostSuccess(postId));
        
        // Show success notification
        dispatch(addNotification({
          title: 'Knowledge Post Deleted',
          content: 'Knowledge post has been deleted successfully',
          type: 'ANNOUNCEMENT',
          userId: user.id,
        }));
      } catch (error) {
        dispatch(deleteKnowledgePostFailure(error.message));
      }
    }
  };

  const openEditModal = (post) => {
    // setCurrentPost(post);
    setValue('title', post.title);
    setValue('content', post.content);
    setValue('category', post.category || '');
    setPostTags(post.tags || []);
    setShowEditModal(true);
  };

  const handleSearch = (e) => {
    dispatch(setSearchQuery(e.target.value));
  };

  const handleCategoryFilter = (category) => {
    dispatch(setSelectedCategory(category === selectedCategory ? null : category));
  };

  const addTag = () => {
    if (tagInput.trim() && !postTags.includes(tagInput.trim())) {
      setPostTags([...postTags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove) => {
    setPostTags(postTags.filter(tag => tag !== tagToRemove));
  };

  const togglePostExpansion = (postId) => {
    setExpandedPost(expandedPost === postId ? null : postId);
  };

  return (
    <div className="px-4 py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-connectteam-dark">Knowledge Base</h1>
        <button
          onClick={() => setShowAddModal(true)}
          className="btn btn-primary btn-sm flex items-center"
        >
          <PlusIcon className="h-4 w-4 mr-1" />
          Add Post
        </button>
      </div>

      {/* Search and Filters */}
      <div className="mb-6">
        <div className="relative mb-3">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search knowledge base..."
            className="input pl-10"
            value={searchQuery}
            onChange={handleSearch}
          />
        </div>
        
        <div className="flex items-center justify-between">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="btn btn-secondary btn-sm flex items-center"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            Filters
          </button>
          
          {selectedCategory && (
            <div className="flex items-center">
              <span className="text-sm text-gray-600 mr-2">
                Category: {selectedCategory}
              </span>
              <button
                onClick={() => dispatch(setSelectedCategory(null))}
                className="text-gray-400 hover:text-gray-600"
              >
                <XMarkIcon className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
        
        {showFilters && (
          <div className="mt-3 p-3 bg-gray-50 rounded-lg">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Categories</h3>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => handleCategoryFilter(category)}
                  className={`px-3 py-1 rounded-full text-xs ${
                    selectedCategory === category
                      ? 'bg-connectteam-blue text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Knowledge Posts List */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="loading-spinner"></div>
        </div>
      ) : knowledgePosts.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-connectteam-dark mb-2">No knowledge posts found</h3>
          <p className="text-gray-600 mb-4">
            {searchQuery || selectedCategory
              ? 'Try adjusting your search or filters'
              : 'Create your first knowledge post to get started'}
          </p>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn btn-primary"
          >
            Create Post
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {knowledgePosts.map((post) => (
            <div key={post.id} className="card p-4">
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1">
                  <h3 className="font-medium text-connectteam-dark">{post.title}</h3>
                  {post.category && (
                    <div className="flex items-center mt-1">
                      <FolderIcon className="h-3 w-3 text-gray-400 mr-1" />
                      <span className="text-xs text-gray-600">{post.category}</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center space-x-1 ml-2">
                  <button
                    onClick={() => openEditModal(post)}
                    className="p-1 text-gray-400 hover:text-connectteam-blue"
                  >
                    <PencilIcon className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDeletePost(post.id)}
                    className="p-1 text-gray-400 hover:text-red-500"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
              
              {/* Content Preview */}
              <div className="mb-3">
                {expandedPost === post.id ? (
                  <div className="text-sm text-gray-700 whitespace-pre-wrap">
                    {post.content}
                  </div>
                ) : (
                  <div className="text-sm text-gray-700">
                    {post.content.length > 150
                      ? `${post.content.substring(0, 150)}...`
                      : post.content}
                  </div>
                )}
                
                {post.content.length > 150 && (
                  <button
                    onClick={() => togglePostExpansion(post.id)}
                    className="text-xs text-connectteam-blue mt-1 flex items-center"
                  >
                    {expandedPost === post.id ? (
                      <>
                        Show less
                        <ChevronUpIcon className="h-3 w-3 ml-1" />
                      </>
                    ) : (
                      <>
                        Show more
                        <ChevronDownIcon className="h-3 w-3 ml-1" />
                      </>
                    )}
                  </button>
                )}
              </div>
              
              {/* Tags */}
              {post.tags && post.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700"
                    >
                      <TagIcon className="h-3 w-3 mr-1" />
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              
              {/* Author and Date */}
              <div className="flex justify-between items-center text-xs text-gray-500">
                <span>
                  By {post.author.firstName} {post.author.lastName}
                </span>
                <span>
                  {new Date(post.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Post Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 max-h-screen overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-connectteam-dark">Add Knowledge Post</h2>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  reset();
                  setPostTags([]);
                  setTagInput('');
                }}
                className="p-1 rounded-full hover:bg-gray-100"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <form onSubmit={handleSubmit(handleCreatePost)}>
              <div className="space-y-4">
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                    Title *
                  </label>
                  <input
                    id="title"
                    type="text"
                    className={`input ${errors.title ? 'border-red-500' : ''}`}
                    {...register('title', { required: 'Title is required' })}
                  />
                  {errors.title && (
                    <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-1">
                    Content *
                  </label>
                  <textarea
                    id="content"
                    rows={6}
                    className={`input ${errors.content ? 'border-red-500' : ''}`}
                    {...register('content', { required: 'Content is required' })}
                  />
                  {errors.content && (
                    <p className="mt-1 text-sm text-red-600">{errors.content.message}</p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <select
                    id="category"
                    className="input"
                    {...register('category')}
                  >
                    <option value="">Select a category</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-1">
                    Tags
                  </label>
                  <div className="flex space-x-2">
                    <input
                      id="tags"
                      type="text"
                      className="input flex-1"
                      placeholder="Add a tag"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                    />
                    <button
                      type="button"
                      onClick={addTag}
                      className="btn btn-secondary"
                    >
                      Add
                    </button>
                  </div>
                  
                  {postTags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {postTags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700"
                        >
                          {tag}
                          <button
                            type="button"
                            onClick={() => removeTag(tag)}
                            className="ml-1 text-gray-500 hover:text-gray-700"
                          >
                            <XMarkIcon className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    reset();
                    setPostTags([]);
                    setTagInput('');
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isLoading}
                >
                  {isLoading ? <div className="loading-spinner"></div> : 'Create Post'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Post Modal */}
      {showEditModal && currentPost && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 max-h-screen overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-connectteam-dark">Edit Knowledge Post</h2>
              <button
                onClick={() => {
                  setShowEditModal(false);
                  // setCurrentPost(null);
                  reset();
                  setPostTags([]);
                  setTagInput('');
                }}
                className="p-1 rounded-full hover:bg-gray-100"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <form onSubmit={handleSubmit(handleUpdatePost)}>
              <div className="space-y-4">
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                    Title *
                  </label>
                  <input
                    id="title"
                    type="text"
                    className={`input ${errors.title ? 'border-red-500' : ''}`}
                    {...register('title', { required: 'Title is required' })}
                  />
                  {errors.title && (
                    <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-1">
                    Content *
                  </label>
                  <textarea
                    id="content"
                    rows={6}
                    className={`input ${errors.content ? 'border-red-500' : ''}`}
                    {...register('content', { required: 'Content is required' })}
                  />
                  {errors.content && (
                    <p className="mt-1 text-sm text-red-600">{errors.content.message}</p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <select
                    id="category"
                    className="input"
                    {...register('category')}
                  >
                    <option value="">Select a category</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-1">
                    Tags
                  </label>
                  <div className="flex space-x-2">
                    <input
                      id="tags"
                      type="text"
                      className="input flex-1"
                      placeholder="Add a tag"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                    />
                    <button
                      type="button"
                      onClick={addTag}
                      className="btn btn-secondary"
                    >
                      Add
                    </button>
                  </div>
                  
                  {postTags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {postTags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700"
                        >
                          {tag}
                          <button
                            type="button"
                            onClick={() => removeTag(tag)}
                            className="ml-1 text-gray-500 hover:text-gray-700"
                          >
                            <XMarkIcon className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    // setCurrentPost(null);
                    reset();
                    setPostTags([]);
                    setTagInput('');
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isLoading}
                >
                  {isLoading ? <div className="loading-spinner"></div> : 'Update Post'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Knowledge;