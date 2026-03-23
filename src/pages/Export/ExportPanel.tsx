import React, { useState, useEffect } from 'react';
import {
  Card,
  Form,
  Input,
  Select,
  Button,
  Space,
  message,
  Spin,
  Alert,
  Divider,
  Checkbox,
  Typography,
} from 'antd';
import {
  DownloadOutlined,
  FileTextOutlined,
  FileMarkdownOutlined,
  BookOutlined,
  LeftOutlined,
} from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../api/inkos';
import type { BookConfig } from '../../types/inkos';

const { Option } = Select;
const { Text, Title } = Typography;

const ExportPanel: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [book, setBook] = useState<BookConfig | null>(null);
  const [exportResult, setExportResult] = useState<{ path: string; wordCount: number } | null>(null);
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
          format: 'txt',
          approvedOnly: true,
        });
      }
    } catch (error) {
      console.error('Failed to fetch book:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (values: any) => {
    setExporting(true);
    setExportResult(null);

    try {
      const result = await api.exportBook(id!, {
        format: values.format,
        output: values.output,
        approvedOnly: values.approvedOnly,
      });

      if (result.success) {
        setExportResult(result.data);
        message.success('导出成功');
      } else {
        message.error(result.error || '导出失败');
      }
    } catch (error: any) {
      message.error(error.message || '导出失败');
    } finally {
      setExporting(false);
    }
  };

  const formatOptions = [
    { value: 'txt', label: 'TXT 文本', icon: <FileTextOutlined /> },
    { value: 'md', label: 'Markdown', icon: <FileMarkdownOutlined /> },
    { value: 'epub', label: 'EPUB 电子书', icon: <BookOutlined /> },
  ];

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
          <h1 style={{ margin: 0 }}>导出书籍</h1>
          <p style={{ margin: '8px 0 0 0' }}>{book.title} - 导出设置</p>
        </div>
      </div>

      <Card>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleExport}
          initialValues={{
            format: 'txt',
            approvedOnly: true,
          }}
        >
          <Form.Item name="format" label="导出格式">
            <Select>
              {formatOptions.map((opt) => (
                <Option key={opt.value} value={opt.value}>
                  <Space>
                    {opt.icon}
                    {opt.label}
                  </Space>
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item name="output" label="输出路径" extra="可选，留空则使用默认路径">
            <Input placeholder="输入输出文件路径（可选）" />
          </Form.Item>

          <Form.Item name="approvedOnly" valuePropName="checked">
            <Checkbox>仅导出已审核通过的章节</Checkbox>
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              icon={<DownloadOutlined />}
              loading={exporting}
              size="large"
            >
              开始导出
            </Button>
          </Form.Item>
        </Form>

        {exportResult && (
          <>
            <Divider />
            <Alert
              message="导出成功"
              description={
                <div>
                  <p><strong>文件路径:</strong> {exportResult.path}</p>
                  <p><strong>总字数:</strong> {exportResult.wordCount?.toLocaleString()}</p>
                </div>
              }
              type="success"
              showIcon
            />
          </>
        )}
      </Card>

      <Card title="格式说明" style={{ marginTop: 16 }}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <div>
            <FileTextOutlined style={{ marginRight: 8 }} />
            <Text strong>TXT 文本</Text>
            <br />
            <Text type="secondary">纯文本格式，适合阅读和编辑</Text>
          </div>
          <div>
            <FileMarkdownOutlined style={{ marginRight: 8 }} />
            <Text strong>Markdown</Text>
            <br />
            <Text type="secondary">Markdown 格式，支持章节标题和格式化</Text>
          </div>
          <div>
            <BookOutlined style={{ marginRight: 8 }} />
            <Text strong>EPUB 电子书</Text>
            <br />
            <Text type="secondary">标准电子书格式，可在各种电子阅读器上阅读</Text>
          </div>
        </Space>
      </Card>
    </div>
  );
};

export default ExportPanel;
