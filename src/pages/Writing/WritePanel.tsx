import React, { useState, useEffect } from 'react';
import {
  Card,
  Form,
  Input,
  InputNumber,
  Button,
  Space,
  message,
  Spin,
  Alert,
  Typography,
  Select,
  Row,
  Col,
} from 'antd';
import {
  PlayCircleOutlined,
  FileTextOutlined,
  LeftOutlined,
} from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../api/inkos';
import type { BookConfig, WriteResult } from '../../types/inkos';

const { TextArea } = Input;
const { Text } = Typography;
const { Option } = Select;

const WritePanel: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [writing, setWriting] = useState(false);
  const [book, setBook] = useState<BookConfig | null>(null);
  const [writeResult, setWriteResult] = useState<WriteResult | WriteResult[] | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const [form] = Form.useForm();

  useEffect(() => {
    if (id) {
      fetchBook();
    }
  }, [id]);

  const fetchBook = async () => {
    setLoading(true);
    try {
      const result = await api.getBook(id!);
      if (result.success) {
        setBook(result.data.book);
        form.setFieldsValue({
          words: result.data.book.chapterWordCount,
          count: 1,
        });
      }
    } catch (error) {
      console.error('Failed to fetch book:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleWrite = async (values: any) => {
    setWriting(true);
    setLogs(['开始写作任务...']);
    setWriteResult(null);

    try {
      const result = await api.writeNext(id!, {
        count: values.count || 1,
        words: values.words,
        context: values.context,
        quiet: values.quiet,
      });

      if (result.success) {
        setWriteResult(result.data);
        setLogs(prev => [...prev, '写作完成！']);
        message.success('写作任务完成');
      } else {
        setLogs(prev => [...prev, `错误: ${result.error}`]);
        message.error(result.error || '写作失败');
      }
    } catch (error: any) {
      setLogs(prev => [...prev, `错误: ${error.message}`]);
      message.error(error.message || '写作失败');
    } finally {
      setWriting(false);
    }
  };

  const handleDraft = async () => {
    const values = form.getFieldsValue();
    setWriting(true);
    setLogs(['开始草稿写作...']);

    try {
      const result = await api.draftChapter(id!, {
        words: values.words,
        quiet: values.quiet,
      });

      if (result.success) {
        setWriteResult(result.data);
        setLogs(prev => [...prev, '草稿写作完成！']);
        message.success('草稿写作完成');
      } else {
        setLogs(prev => [...prev, `错误: ${result.error}`]);
        message.error(result.error || '草稿写作失败');
      }
    } catch (error: any) {
      setLogs(prev => [...prev, `错误: ${error.message}`]);
      message.error(error.message || '草稿写作失败');
    } finally {
      setWriting(false);
    }
  };

  const renderWriteResult = () => {
    if (!writeResult) return null;

    const results = Array.isArray(writeResult) ? writeResult : [writeResult];

    return (
      <Card title="写作结果" style={{ marginTop: 16 }}>
        {results.map((result, index) => (
          <Card key={index} type="inner" style={{ marginBottom: 8 }}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <div>
                <Text strong>第 {result.chapterNumber} 章: </Text>
                <Text>{result.title}</Text>
              </div>
              <div>
                <Text type="secondary">字数: </Text>
                <Text>{result.wordCount?.toLocaleString()}</Text>
              </div>
              <div>
                <Text type="secondary">状态: </Text>
                <Text type={result.status === 'approved' ? 'success' : 'warning'}>
                  {result.status}
                </Text>
              </div>
              {result.auditResult && (
                <div>
                  <Text type="secondary">审核: </Text>
                  <Text type={result.auditResult.passed ? 'success' : 'danger'}>
                    {result.auditResult.passed ? '通过' : '未通过'}
                  </Text>
                  {result.auditResult.issues && result.auditResult.issues.length > 0 && (
                    <div style={{ marginTop: 8 }}>
                      <Text type="secondary">问题: </Text>
                      <ul style={{ margin: 0, paddingLeft: 20 }}>
                        {result.auditResult.issues.map((issue, i) => (
                          <li key={i}>{typeof issue === 'string' ? issue : issue.description}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </Space>
          </Card>
        ))}
      </Card>
    );
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!book) {
    return (
      <Card>
        <Alert message="书籍不存在" type="error" />
      </Card>
    );
  }

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Button icon={<LeftOutlined />} onClick={() => navigate(`/books/${id}`)} size="large" />
        <div>
          <h1 style={{ margin: 0 }}>写作控制面板</h1>
          <p style={{ margin: '8px 0 0 0' }}>{book.title} - 写作控制</p>
        </div>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="写作参数">
            <Form
              form={form}
              layout="vertical"
              onFinish={handleWrite}
              initialValues={{
                count: 1,
                words: book.chapterWordCount,
                quiet: false,
              }}
            >
              <Form.Item name="count" label="写作章节数">
                <InputNumber min={1} max={10} style={{ width: '100%' }} />
              </Form.Item>
              <Form.Item name="words" label="每章字数">
                <InputNumber min={1000} max={10000} step={100} style={{ width: '100%' }} />
              </Form.Item>
              <Form.Item name="context" label="创作指导">
                <TextArea
                  rows={4}
                  placeholder="输入创作指导或剧情提示（可选）"
                />
              </Form.Item>
              <Form.Item name="quiet" label="静默模式">
                <Select>
                  <Option value={false}>否（显示详细输出）</Option>
                  <Option value={true}>是（减少输出）</Option>
                </Select>
              </Form.Item>
              <Form.Item>
                <Space>
                  <Button
                    type="primary"
                    htmlType="submit"
                    icon={<PlayCircleOutlined />}
                    loading={writing}
                  >
                    开始写作
                  </Button>
                  <Button
                    icon={<FileTextOutlined />}
                    onClick={handleDraft}
                    loading={writing}
                  >
                    草稿模式
                  </Button>
                </Space>
              </Form.Item>
            </Form>
          </Card>

          <Card title="快捷模板" style={{ marginTop: 16 }}>
            <Space wrap>
              <Button onClick={() => form.setFieldsValue({ count: 1, words: 2000 })}>
                短章模式 (2000字)
              </Button>
              <Button onClick={() => form.setFieldsValue({ count: 1, words: 3000 })}>
                标准模式 (3000字)
              </Button>
              <Button onClick={() => form.setFieldsValue({ count: 1, words: 5000 })}>
                长章模式 (5000字)
              </Button>
              <Button onClick={() => form.setFieldsValue({ count: 3, words: 3000 })}>
                连续写作 (3章)
              </Button>
            </Space>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card title="执行日志">
            <div className="log-output" style={{ minHeight: 200 }}>
              {logs.map((log, index) => (
                <div key={index}>{log}</div>
              ))}
              {writing && <div>正在执行...</div>}
            </div>
          </Card>

          {renderWriteResult()}
        </Col>
      </Row>
    </div>
  );
};

export default WritePanel;
