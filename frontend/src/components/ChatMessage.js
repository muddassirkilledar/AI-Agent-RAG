import React from 'react';
import './ChatMessage.css';

const ChatMessage = ({ message, onDelete }) => {
  const { id, type, content, timestamp, isError } = message;
  const isUser = type === 'user';
  
  const formatTime = (date) => {
    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(date);
  };

  const handleDelete = () => {
    if (onDelete) {
      onDelete(id);
    }
  };

  return (
    <div className={`message ${isUser ? 'user-message' : 'assistant-message'} ${isError ? 'error-message' : ''}`}>
      <div className="message-avatar">
        {isUser ? (
          <div className="user-avatar">U</div>
        ) : (
          <div className="assistant-avatar">AI</div>
        )}
      </div>
      
      <div className="message-content">
        <div className="message-text">
          {content}
        </div>
        <div className="message-footer">
          <div className="message-timestamp">
            {formatTime(timestamp)}
          </div>
          {onDelete && (
            <button 
              onClick={handleDelete}
              className="delete-message-btn"
              title="Delete message"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M3 6H5H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                <path d="M8 6V4C8 3.44772 8.44772 3 9 3H15C15.5523 3 16 3.44772 16 4V6M19 6V20C19 20.5523 18.5523 21 18 21H6C5.44772 21 5 20.5523 5 20V6H19Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;

