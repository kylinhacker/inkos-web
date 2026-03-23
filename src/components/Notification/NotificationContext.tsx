import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { notification } from 'antd';
import { api } from '../../api/inkos';

interface NotificationMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message: string;
  timestamp: number;
}

interface NotificationContextType {
  messages: NotificationMessage[];
  addMessage: (msg: Omit<NotificationMessage, 'id' | 'timestamp'>) => void;
  clearMessage: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

let messageId = 0;

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [messages, setMessages] = useState<NotificationMessage[]>([]);

  const addMessage = useCallback((msg: Omit<NotificationMessage, 'id' | 'timestamp'>) => {
    const id = `msg-${++messageId}`;
    const newMsg: NotificationMessage = {
      ...msg,
      id,
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, newMsg]);

    notification[msg.type]({
      message: msg.title,
      description: msg.message,
      duration: 5,
      placement: 'topRight',
    });

    setTimeout(() => {
      setMessages((prev) => prev.filter((m) => m.id !== id));
    }, 5000);
  }, []);

  const clearMessage = useCallback((id: string) => {
    setMessages((prev) => prev.filter((m) => m.id !== id));
    notification.destroy(id);
  }, []);

  return (
    <NotificationContext.Provider value={{ messages, addMessage, clearMessage }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within NotificationProvider');
  }
  return context;
};