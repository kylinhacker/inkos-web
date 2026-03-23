import React, { useState } from 'react';
import {
  Card,
  Form,
  Input,
  Button,
  Space,
  message,
  Spin,
  Upload,
  Descriptions,
  Divider,
  Typography,
  Select,
} from 'antd';
import {
  UploadOutlined,
  FileTextOutlined,
  ImportOutlined,
  BarChartOutlined,
  LeftOutlined,
} from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../api/inkos';
import type { StyleProfile } from '../../types/inkos';

const { TextArea } = Input;
const { Option } = Select;
const { Text, Title, Paragraph } = Typography;

const Style: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [analyzing, setAnalyzing] = useState(false);
  const [importing, setImporting] = useState(false);
  const [styleProfile, setStyleProfile] = useState<StyleProfile | null>(null);
  const [filePath, setFilePath] = useState('');
  const [analyzeForm] = Form.useForm();
  const [importForm] = Form.useForm();

  const handleAnalyze = async (values: any) => {
    if (!values.file) {
      message.error('请输入文件路径');
      return;
    }

    setAnalyzing(true);
    try {
      const result = await api.analyzeStyle(values.file);
      if (result.success) {
        setStyleProfile(result.data);
        message.success('风格分析完成');
      } else {
        message.error(result.error || '分析失败');
      }
    } catch (error: any) {
      message.error(error.message || '分析失败');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleImport = async (values: any) => {
    if (!values.file) {
      message.error('请输入文件路径');
      return;
    }

    setImporting(true);
    try {
      const result = await api.importStyle({
        file: values.file,
        bookId: id,
        name: values.name,
      });
      if (result.success) {
        message.success('风格导入成功');
        importForm.resetFields();
      } else {
        message.error(result.error || '导入失败');
      }
    } catch (error: any) {
      message.error(error.message || '导入失败');
    } finally {
      setImporting(false);
    }
  };

  const handleUpload = async (info: any) => {
    if (info.file.status === 'done') {
      const path = info.file.response?.data?.path;
      if (path) {
        setFilePath(path);
        analyzeForm.setFieldsValue({ file: path });
        importForm.setFieldsValue({ file: path });
        message.success('文件上传成功');
      }
    } else if (info.file.status === 'error') {
      message.error('文件上传失败');
    }
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Button icon={<LeftOutlined />} onClick={() => navigate(`/books/${id}`)} size="large" />
        <div>
          <h1 style={{ margin: 0 }}><BarChartOutlined /> 风格分析</h1>
          <p style={{ margin: '8px 0 0 0' }}>分析参考小说的文风特征，导入到当前书籍</p>
        </div>
      </div>

      <Card title="上传参考文件" style={{ marginBottom: 16 }}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <Text>上传 txt 或 md 格式的参考小说文件</Text>
          <Upload
            action="/api/upload"
            onChange={handleUpload}
            accept=".txt,.md"
            maxCount={1}
          >
            <Button icon={<UploadOutlined />}>选择文件</Button>
          </Upload>
          {filePath && (
            <Text type="secondary">已上传: {filePath}</Text>
          )}
        </Space>
      </Card>

      <Card title="风格分析" style={{ marginBottom: 16 }}>
        <Form
          form={analyzeForm}
          layout="vertical"
          onFinish={handleAnalyze}
        >
          <Form.Item
            name="file"
            label="文件路径"
            rules={[{ required: true, message: '请输入文件路径' }]}
          >
            <Input placeholder="输入参考文件路径，如 ./reference.txt" />
          </Form.Item>
          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              icon={<FileTextOutlined />}
              loading={analyzing}
            >
              开始分析
            </Button>
          </Form.Item>
        </Form>

        {styleProfile && (
          <>
            <Divider />
            <Title level={5}>分析结果</Title>
            <Descriptions bordered column={{ xs: 1, sm: 2, md: 3 }}>
              <Descriptions.Item label="来源文件">{styleProfile.sourceName}</Descriptions.Item>
              <Descriptions.Item label="平均句子长度">
                {styleProfile.avgSentenceLength?.toFixed(1)} 字
              </Descriptions.Item>
              <Descriptions.Item label="句子长度标准差">
                {styleProfile.sentenceLengthStdDev?.toFixed(1)}
              </Descriptions.Item>
              <Descriptions.Item label="平均段落长度">
                {styleProfile.avgParagraphLength?.toFixed(1)} 句
              </Descriptions.Item>
              <Descriptions.Item label="段落长度范围">
                {styleProfile.paragraphLengthRange?.min} - {styleProfile.paragraphLengthRange?.max} 句
              </Descriptions.Item>
              <Descriptions.Item label="词汇多样性">
                {styleProfile.vocabularyDiversity?.toFixed(3)}
              </Descriptions.Item>
            </Descriptions>

            {styleProfile.topPatterns && styleProfile.topPatterns.length > 0 && (
              <>
                <Divider />
                <Title level={5}>常见模式</Title>
                <div>
                  {styleProfile.topPatterns.map((pattern, index) => (
                    <Text key={index} style={{ display: 'block', marginBottom: 4 }}>
                      • {pattern}
                    </Text>
                  ))}
                </div>
              </>
            )}

            {styleProfile.rhetoricalFeatures && styleProfile.rhetoricalFeatures.length > 0 && (
              <>
                <Divider />
                <Title level={5}>修辞特征</Title>
                <div>
                  {styleProfile.rhetoricalFeatures.map((feature, index) => (
                    <Text key={index} style={{ display: 'block', marginBottom: 4 }}>
                      • {feature}
                    </Text>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </Card>

      <Card title="导入风格">
        <Form
          form={importForm}
          layout="vertical"
          onFinish={handleImport}
        >
          <Form.Item
            name="file"
            label="文件路径"
            rules={[{ required: true, message: '请输入文件路径' }]}
          >
            <Input placeholder="输入参考文件路径" />
          </Form.Item>
          <Form.Item
            name="name"
            label="风格名称"
          >
            <Input placeholder="输入风格名称（可选）" />
          </Form.Item>
          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              icon={<ImportOutlined />}
              loading={importing}
            >
              导入风格
            </Button>
          </Form.Item>
        </Form>
        <Text type="secondary">
          导入的风格将用于指导当前书籍的写作，使 AI 模仿参考作品的文风
        </Text>
      </Card>

      <Card title="使用说明" style={{ marginTop: 16 }}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <div>
            <Text strong>1. 上传参考文件</Text>
            <br />
            <Text type="secondary">上传一段或多段您喜欢的小说文本（txt 或 md 格式）</Text>
          </div>
          <div>
            <Text strong>2. 分析风格</Text>
            <br />
            <Text type="secondary">系统将分析文本的句子长度、段落结构、词汇多样性等特征</Text>
          </div>
          <div>
            <Text strong>3. 导入风格</Text>
            <br />
            <Text type="secondary">将分析结果导入到当前书籍，AI 将在写作时模仿这种风格</Text>
          </div>
        </Space>
      </Card>
    </div>
  );
};

export default Style;
