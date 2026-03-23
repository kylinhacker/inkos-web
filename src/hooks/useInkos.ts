import { useState, useCallback } from 'react';
import { message } from 'antd';
import { api } from '../api/inkos';
import type { ApiResponse } from '../types/inkos';

interface UseInkosOptions {
  onSuccess?: (data: any) => void;
  onError?: (error: string) => void;
  showSuccessMessage?: boolean;
  showErrorMessage?: boolean;
}

export function useInkos<T>(options: UseInkosOptions = {}) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(
    async (apiCall: () => Promise<ApiResponse<T>>) => {
      setLoading(true);
      setError(null);

      try {
        const result = await apiCall();

        if (result.success) {
          setData(result.data);
          if (options.showSuccessMessage) {
            message.success('操作成功');
          }
          options.onSuccess?.(result.data);
          return result.data;
        } else {
          const errorMsg = result.error || '操作失败';
          setError(errorMsg);
          if (options.showErrorMessage !== false) {
            message.error(errorMsg);
          }
          options.onError?.(errorMsg);
          return null;
        }
      } catch (err: any) {
        const errorMsg = err.message || '网络请求失败';
        setError(errorMsg);
        if (options.showErrorMessage !== false) {
          message.error(errorMsg);
        }
        options.onError?.(errorMsg);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [options]
  );

  return { loading, data, error, execute, setData };
}

export function useProjectStatus() {
  const [status, setStatus] = useState<{
    projectName: string;
    projectPath: string;
    books: any[];
    totalChapters: number;
    totalWords: number;
    pendingReviews: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStatus = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api.getStatus();
      if (result.success) {
        setStatus(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch project status:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  return { status, loading, fetchStatus };
}

export function useBooks() {
  const [books, setBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api.getBooks();
      if (result.success) {
        setBooks(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch books:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  return { books, loading, fetchBooks, setBooks };
}

export function useBook(bookId: string) {
  const [book, setBook] = useState<any>(null);
  const [chapters, setChapters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBook = useCallback(async () => {
    if (!bookId) return;
    setLoading(true);
    try {
      const result = await api.getBook(bookId);
      if (result.success) {
        setBook(result.data.book);
        setChapters(result.data.chapters);
      }
    } catch (error) {
      console.error('Failed to fetch book:', error);
    } finally {
      setLoading(false);
    }
  }, [bookId]);

  return { book, chapters, loading, fetchBook, setBook, setChapters };
}

export default useInkos;
