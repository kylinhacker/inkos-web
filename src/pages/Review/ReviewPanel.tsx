import React, { useEffect, useState } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Tag,
  Modal,
  Input,
  message,
  Spin,
  Empty,
  Popconfirm,
  Select,
  Tooltip,
} from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  CheckOutlined,
  EyeOutlined,
  LeftOutlined,
  EditOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/inkos';
import type { ChapterMeta } from '../../types/inkos';

const { TextArea } = Input;
const { Option } = Select;

interface ReviewItem {
  bookId: string;
  number: number;
  title: string;
  wordCount: number;
  status: string;
  bookTitle: string;
  issues: string[];
  reviseResult?: string;
  auditIssues?: string[];
  createdAt?: string;
  updatedAt?: string;
}

const ReviewPanel: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [reviewList, setReviewList] = useState<ReviewItem[]>([]);
  const [rejectModalVisible, setRejectModalVisible] = useState(false);
  const [selectedChapter, setSelectedChapter] = useState<ReviewItem | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [processingKey, setProcessingKey] = useState<string | null>(null);

  useEffect(() => {
    fetchReviewList();
  }, []);

  const fetchReviewList = async () => {
    setLoading(true);
    try {
      const result = await api.getReviewList();
      console.log('[DEBUG] Review list result:', result);
      if (result.success) {
        const data = result.data as any;
        const pendingData = data?.pending || data || [];
        const items = Array.isArray(pendingData) ? pendingData : [];
        console.log('[DEBUG] Review items:', items);
        setReviewList(items.map((item: any) => ({
          bookId: item.bookId || '',
          number: item.chapter || 0,
          title: item.chapterTitle || `第${item.chapter}章`,
          wordCount: item.wordCount || 0,
          status: item.status || 'unknown',
          bookTitle: item.title || '未知书籍',
          issues: item.issues || [],
          reviseResult: item.reviseResult || '',
        })));
      }
    } catch (error) {
      console.error('Failed to fetch review list:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (item: ReviewItem) => {
    const key = `${item.bookId}-${item.number}`;
    setProcessingKey(key);
    try {
      const result = await api.approveChapter(item.bookId, item.number);
      if (result.success) {
        message.success('审核通过');
        fetchReviewList();
      } else {
        message.error(result.error || '操作失败');
      }
    } catch (error: any) {
      message.error(error.message || '操作失败');
    } finally {
      setProcessingKey(null);
    }
  };

  const handleRevise = async (item: ReviewItem) => {
    const key = `revise-${item.bookId}-${item.number}`;
    setProcessingKey(key);
    try {
      const result = await api.reviseChapter(item.bookId, item.number);
      if (result.success) {
        message.success('修订成功');
        fetchReviewList();
      } else {
        message.error(result.error || '修订失败');
      }
    } catch (error: any) {
      message.error(error.message || '修订失败');
    } finally {
      setProcessingKey(null);
    }
  };

  const handleApproveAll = async () => {
    setProcessingKey('approve-all');
    try {
      const result = await api.approveAll();
      if (result.success) {
        message.success(`已通过 ${result.data?.count || 0} 个章节`);
        fetchReviewList();
      } else {
        message.error(result.error || '操作失败');
      }
    } catch (error: any) {
      message.error(error.message || '操作失败');
    } finally {
      setProcessingKey(null);
    }
  };

  const handleReject = async () => {
    if (!selectedChapter) return;
    
    const key = `reject-${selectedChapter.bookId}-${selectedChapter.number}`;
    setProcessingKey(key);
    try {
      const result = await api.rejectChapter(
        selectedChapter.bookId,
        selectedChapter.number,
        rejectReason
      );
      if (result.success) {
        message.success('已拒绝该章节');
        setRejectModalVisible(false);
        setSelectedChapter(null);
        setRejectReason('');
        fetchReviewList();
      } else {
        message.error(result.error || '操作失败');
      }
    } catch (error: any) {
      message.error(error.message || '操作失败');
    } finally {
      setProcessingKey(null);
    }
  };

  const columns = [
    {
      title: '书籍',
      dataIndex: 'bookTitle',
      key: 'bookTitle',
      render: (text: string, record: ReviewItem) => (
        <a onClick={() => window.location.href = `/books/${record.bookId}`}>
          {text}
        </a>
      ),
    },
    {
      title: '章节',
      dataIndex: 'number',
      key: 'number',
      width: 80,
    },
    {
      title: '标题',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: '字数',
      dataIndex: 'wordCount',
      key: 'wordCount',
      render: (count: number) => count?.toLocaleString() || 0,
    },
    {
      title: '审核备注',
      key: 'issues',
      ellipsis: true,
      render: (_: any, record: ReviewItem) => {
        if (!record.issues || record.issues.length === 0) {
          return <span style={{ color: '#52c41a' }}>通过</span>;
        }
        return (
          <Tooltip
            title={record.issues.map((issue, i) => (
              <div key={i} style={{ maxWidth: 400 }}>{issue}</div>
            ))}
            overlayStyle={{ maxHeight: 300, overflowY: 'auto' }}
          >
            <span style={{ color: '#ff4d4f' }}>
              {record.issues.length} 个问题
            </span>
          </Tooltip>
        );
      },
    },
    {
      title: '操作',
      key: 'actions',
      width: 280,
      render: (_: any, record: ReviewItem) => {
        const key = `${record.bookId}-${record.number}`;
        return (
          <Space size="small">
            <Button
              type="primary"
              size="small"
              icon={<CheckOutlined />}
              onClick={() => handleApprove(record)}
              loading={processingKey === key}
            >
              通过
            </Button>
            <Button
              danger
              size="small"
              icon={<CloseCircleOutlined />}
              onClick={() => {
                setSelectedChapter(record);
                setRejectModalVisible(true);
              }}
              loading={processingKey === `reject-${key}`}
            >
              拒绝
            </Button>
            <Tooltip title={record.reviseResult ? `上次修订结果: ${record.reviseResult}` : '点击修订'}>
              <Button
                size="small"
                icon={<EditOutlined />}
                onClick={() => handleRevise(record)}
                loading={processingKey === `revise-${key}`}
              >
                修订
              </Button>
            </Tooltip>
          </Space>
        );
      },
    },
  ];

  const presetReasons = [
    '内容质量不达标',
    '情节发展不合理',
    '人物塑造不够丰满',
    '文笔需要改进',
    '与大纲不符',
    '其他问题',
  ];

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Button icon={<LeftOutlined />} onClick={() => navigate('/')} size="large" />
          <div>
            <h1 style={{ margin: 0 }}>审核管理</h1>
            <p style={{ margin: '8px 0 0 0' }}>待审核章节列表</p>
          </div>
        </div>
        <Space>
          <Button onClick={fetchReviewList}>刷新</Button>
          {reviewList.length > 0 && (
            <Popconfirm
              title="确定要通过所有待审核章节吗？"
              onConfirm={handleApproveAll}
            >
              <Button type="primary" icon={<CheckCircleOutlined />} loading={!!processingKey}>
                全部通过
              </Button>
            </Popconfirm>
          )}
        </Space>
      </div>

      <Card>
        {reviewList.length === 0 ? (
          <Empty description="暂无待审核章节" />
        ) : (
          <Table
            columns={columns}
            dataSource={reviewList}
            rowKey={(record) => `${record.bookId}-${record.number}`}
            pagination={{ pageSize: 20 }}
          />
        )}
      </Card>

      <Modal
        title="拒绝章节"
        open={rejectModalVisible}
        onCancel={() => {
          setRejectModalVisible(false);
          setSelectedChapter(null);
          setRejectReason('');
        }}
        onOk={handleReject}
        confirmLoading={!!processingKey}
      >
        <div style={{ marginBottom: 16 }}>
          <strong>章节: </strong>
          {selectedChapter?.bookTitle} - 第 {selectedChapter?.number} 章 {selectedChapter?.title}
        </div>
        <div style={{ marginBottom: 8 }}>
          <strong>拒绝原因:</strong>
        </div>
        <Space direction="vertical" style={{ width: '100%' }}>
          <Select
            placeholder="选择预设原因"
            style={{ width: '100%' }}
            onChange={(value) => setRejectReason(value)}
            allowClear
          >
            {presetReasons.map((reason) => (
              <Option key={reason} value={reason}>{reason}</Option>
            ))}
          </Select>
          <TextArea
            rows={4}
            placeholder="或输入自定义拒绝原因"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
        </Space>
      </Modal>
    </div>
  );
};

export default ReviewPanel;
