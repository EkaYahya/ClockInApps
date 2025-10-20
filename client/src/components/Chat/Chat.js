import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import {
  PlusIcon,
  PaperAirplaneIcon,
  UserGroupIcon,
  MagnifyingGlassIcon,
  EllipsisVerticalIcon,
} from '@heroicons/react/24/outline';
import { chatsAPI } from '../../services/api';
import {
  fetchChatsStart,
  fetchChatsSuccess,
  fetchChatsFailure,
  fetchChatStart,
  fetchChatSuccess,
  fetchChatFailure,
  createChatStart,
  createChatSuccess,
  createChatFailure,
  sendMessageStart,
  sendMessageSuccess,
  sendMessageFailure,
  receiveMessage,
  deleteChatStart,
  deleteChatSuccess,
  deleteChatFailure,
} from '../../store/slices/chatSlice';
import { addNotification } from '../../store/slices/notificationSlice';

const Chat = () => {
  const dispatch = useDispatch();
  const { chats, currentChat, isLoading } = useSelector(state => state.chats);
  const { user } = useSelector(state => state.auth);
  const { socket } = useSelector(state => state.socket);
  
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [message, setMessage] = useState('');
  const [showChatOptions, setShowChatOptions] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  // Fetch chats on component mount
  useEffect(() => {
    fetchChats();
  }, []);

  // Join current chat room
  useEffect(() => {
    if (currentChat && socket) {
      socket.emit('join-chat', currentChat.id);
    }
    
    return () => {
      if (currentChat && socket) {
        socket.emit('leave-chat', currentChat.id);
      }
    };
  }, [currentChat, socket]);

  // Listen for new messages
  useEffect(() => {
    if (socket) {
      socket.on('new-message', (data) => {
        dispatch(receiveMessage(data));
        
        // Show notification if message is not from current user
        if (data.authorId !== user.id) {
          dispatch(addNotification({
            title: 'New Message',
            content: `${data.author.firstName}: ${data.content}`,
            type: 'MESSAGE',
            userId: user.id,
          }));
        }
      });
    }
    
    return () => {
      if (socket) {
        socket.off('new-message');
      }
    };
  }, [socket, dispatch, user.id]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    scrollToBottom();
  }, [currentChat?.messages]);

  const fetchChats = async () => {
    try {
      dispatch(fetchChatsStart());
      const response = await chatsAPI.getAll();
      dispatch(fetchChatsSuccess(response));
    } catch (error) {
      dispatch(fetchChatsFailure(error.message));
    }
  };

  const fetchChat = async (chatId) => {
    try {
      dispatch(fetchChatStart());
      const response = await chatsAPI.getById(chatId);
      dispatch(fetchChatSuccess(response));
    } catch (error) {
      dispatch(fetchChatFailure(error.message));
    }
  };

  const handleCreateChat = async (data) => {
    try {
      dispatch(createChatStart());
      const response = await chatsAPI.create(data);
      dispatch(createChatSuccess(response));
      
      // Reset form and close modal
      reset();
      setShowNewChatModal(false);
      
      // Open the new chat
      fetchChat(response.id);
      
      // Show success notification
      dispatch(addNotification({
        title: 'Chat Created',
        content: `Chat "${response.name || 'New Chat'}" has been created successfully`,
        type: 'MESSAGE',
        userId: user.id,
      }));
      
      // Send real-time notification to participants
      if (response.participants && response.participants.length > 1 && socket) {
        response.participants.forEach(participant => {
          if (participant.id !== user.id) {
            socket.emit('send-notification', {
              title: 'Added to Chat',
              content: `You have been added to a new chat`,
              type: 'MESSAGE',
              userId: participant.id,
            });
          }
        });
      }
    } catch (error) {
      dispatch(createChatFailure(error.message));
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!message.trim() || !currentChat) return;
    
    try {
      const messageData = {
        content: message.trim(),
      };
      
      dispatch(sendMessageStart());
      const response = await chatsAPI.sendMessage(currentChat.id, messageData);
      dispatch(sendMessageSuccess(response));
      
      // Send real-time message
      if (socket) {
        socket.emit('send-message', {
          ...response,
          chatId: currentChat.id,
        });
      }
      
      // Clear input and focus
      setMessage('');
      inputRef.current?.focus();
    } catch (error) {
      dispatch(sendMessageFailure(error.message));
    }
  };

  const handleDeleteChat = async (chatId) => {
    if (window.confirm('Are you sure you want to delete this chat?')) {
      try {
        dispatch(deleteChatStart());
        await chatsAPI.delete(chatId);
        dispatch(deleteChatSuccess(chatId));
        
        // Clear current chat if it was the deleted one
        if (currentChat && currentChat.id === chatId) {
          dispatch(fetchChatSuccess(null));
        }
        
        // Show success notification
        dispatch(addNotification({
          title: 'Chat Deleted',
          content: 'Chat has been deleted successfully',
          type: 'ANNOUNCEMENT',
          userId: user.id,
        }));
      } catch (error) {
        dispatch(deleteChatFailure(error.message));
      }
    }
    
    setShowChatOptions(null);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const filteredChats = chats.filter(chat =>
    chat.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (chat.participants && chat.participants.some(participant =>
      participant.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      participant.lastName.toLowerCase().includes(searchQuery.toLowerCase())
    ))
  );

  const getOtherParticipant = (chat) => {
    if (chat.isPrivate && chat.participants && chat.participants.length === 2) {
      return chat.participants.find(p => p.id !== user.id);
    }
    return null;
  };

  const getChatDisplayName = (chat) => {
    if (chat.name) return chat.name;
    
    const otherParticipant = getOtherParticipant(chat);
    if (otherParticipant) {
      return `${otherParticipant.firstName} ${otherParticipant.lastName}`;
    }
    
    return 'Unnamed Chat';
  };

  const getLastMessage = (chat) => {
    if (!chat.messages || chat.messages.length === 0) {
      return 'No messages yet';
    }
    
    const lastMessage = chat.messages[0];
    const isOwnMessage = lastMessage.authorId === user.id;
    
    return isOwnMessage
      ? `You: ${lastMessage.content}`
      : `${lastMessage.author ? lastMessage.author.firstName : 'Unknown'}: ${lastMessage.content}`;
  };

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <h1 className="text-xl font-bold text-connectteam-dark">Chat</h1>
          <button
            onClick={() => setShowNewChatModal(true)}
            className="btn btn-primary btn-sm flex items-center"
          >
            <PlusIcon className="h-4 w-4 mr-1" />
            New Chat
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="px-4 py-3 border-b border-gray-200">
        <div className="relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search chats..."
            className="input pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Chat List */}
        <div className="w-full md:w-1/3 border-r border-gray-200 overflow-y-auto">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <div className="loading-spinner"></div>
            </div>
          ) : filteredChats.length === 0 ? (
            <div className="text-center py-12">
              <UserGroupIcon className="h-12 w-12 text-gray-400 mx-auto mb-3" />
              <h3 className="text-lg font-medium text-connectteam-dark mb-1">No chats yet</h3>
              <p className="text-gray-600 mb-4">Create your first chat to get started</p>
              <button
                onClick={() => setShowNewChatModal(true)}
                className="btn btn-primary"
              >
                Create Chat
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {filteredChats.map((chat) => (
                <div
                  key={chat.id}
                  onClick={() => fetchChat(chat.id)}
                  className={`px-4 py-3 hover:bg-gray-50 cursor-pointer flex items-center space-x-3 ${
                    currentChat?.id === chat.id ? 'bg-blue-50' : ''
                  }`}
                >
                  <div className="flex-shrink-0">
                    {chat.isPrivate ? (
                      <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-gray-700">
                          {getOtherParticipant(chat)?.firstName?.charAt(0) || 'U'}
                        </span>
                      </div>
                    ) : (
                      <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                        <UserGroupIcon className="h-5 w-5 text-white" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <p className="text-sm font-medium text-connectteam-dark truncate">
                        {getChatDisplayName(chat)}
                      </p>
                      <div className="relative">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowChatOptions(showChatOptions === chat.id ? null : chat.id);
                          }}
                          className="p-1 rounded-full hover:bg-gray-200"
                        >
                          <EllipsisVerticalIcon className="h-4 w-4 text-gray-400" />
                        </button>
                        
                        {showChatOptions === chat.id && (
                          <div className="absolute right-0 mt-1 w-48 bg-white rounded-md shadow-lg z-10 py-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteChat(chat.id);
                              }}
                              className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                            >
                              Delete Chat
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 truncate">
                      {getLastMessage(chat)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Chat Messages */}
        {currentChat ? (
          <div className="flex-1 flex flex-col">
            {/* Chat Header */}
            <div className="px-4 py-3 border-b border-gray-200 bg-white">
              <div className="flex items-center">
                {currentChat.isPrivate ? (
                  <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center mr-3">
                    <span className="text-xs font-medium text-gray-700">
                      {getOtherParticipant(currentChat)?.firstName?.charAt(0) || 'U'}
                    </span>
                  </div>
                ) : (
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center mr-3">
                    <UserGroupIcon className="h-4 w-4 text-white" />
                  </div>
                )}
                <div>
                  <h3 className="text-sm font-medium text-connectteam-dark">
                    {getChatDisplayName(currentChat)}
                  </h3>
                  <p className="text-xs text-gray-600">
                    {currentChat.isPrivate
                      ? getOtherParticipant(currentChat)?.email || 'No email'
                      : `${currentChat.participants?.length || 0} participants`}
                  </p>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
              {currentChat.messages && currentChat.messages.length > 0 ? (
                currentChat.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.authorId === user.id ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-xs px-4 py-2 rounded-2xl ${
                        msg.authorId === user.id
                          ? 'bg-connectteam-blue text-white'
                          : 'bg-gray-200 text-gray-900'
                      }`}
                    >
                      <p className="text-sm">{msg.content}</p>
                      <p className={`text-xs mt-1 ${
                        msg.authorId === user.id ? 'text-blue-100' : 'text-gray-500'
                      }`}>
                        {new Date(msg.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500">No messages yet. Start the conversation!</p>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="px-4 py-3 border-t border-gray-200 bg-white">
              <form onSubmit={handleSendMessage} className="flex space-x-2">
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Type a message..."
                  className="input flex-1"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
                <button
                  type="submit"
                  disabled={!message.trim()}
                  className="btn btn-primary p-2"
                >
                  <PaperAirplaneIcon className="h-5 w-5" />
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <UserGroupIcon className="h-12 w-12 text-gray-400 mx-auto mb-3" />
              <h3 className="text-lg font-medium text-connectteam-dark mb-1">Select a chat</h3>
              <p className="text-gray-600">Choose a chat from the list to start messaging</p>
            </div>
          </div>
        )}
      </div>

      {/* New Chat Modal */}
      {showNewChatModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-connectteam-dark">Create New Chat</h2>
              <button
                onClick={() => {
                  setShowNewChatModal(false);
                  reset();
                }}
                className="p-1 rounded-full hover:bg-gray-100"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <form onSubmit={handleSubmit(handleCreateChat)}>
              <div className="space-y-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                    Chat Name (optional)
                  </label>
                  <input
                    id="name"
                    type="text"
                    className="input"
                    placeholder="Group chat name"
                    {...register('name')}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Leave empty for a private chat with one person
                  </p>
                </div>
                
                <div>
                  <label htmlFor="participantIds" className="block text-sm font-medium text-gray-700 mb-1">
                    Participants *
                  </label>
                  <textarea
                    id="participantIds"
                    rows={3}
                    className="input"
                    placeholder="Enter user IDs separated by commas"
                    {...register('participantIds', { required: 'At least one participant is required' })}
                  />
                  {errors.participantIds && (
                    <p className="mt-1 text-sm text-red-600">{errors.participantIds.message}</p>
                  )}
                  <p className="text-xs text-gray-500 mt-1">
                    Enter user IDs separated by commas (e.g., user1, user2)
                  </p>
                </div>
                
                <div>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      className="mr-2"
                      {...register('isPrivate')}
                    />
                    <span className="text-sm text-gray-700">Private Chat</span>
                  </label>
                  <p className="text-xs text-gray-500 mt-1">
                    Private chats can only have two participants
                  </p>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowNewChatModal(false);
                    reset();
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
                  {isLoading ? <div className="loading-spinner"></div> : 'Create Chat'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chat;