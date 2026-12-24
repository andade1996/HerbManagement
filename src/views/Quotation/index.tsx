import { InboxOutlined, SearchOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import {
  Alert,
  App,
  Button,
  Card,
  Input,
  Space,
  Spin,
  Table,
  Tag,
  Upload,
} from 'antd';
import { useMemo, useState } from 'react';
import { buildQuotationColumns } from './columns';
import { parseQuotationFile } from './parseExcel';
import QuotationCalculatorModal from './QuotationCalculatorModal';
import type { QuotationRow } from './types';

/** 报价单页：上传 Excel → 解析 → 按 6 列展示，可搜索 */
export default function QuotationPage() {
  const { message } = App.useApp();
  const [rows, setRows] = useState<QuotationRow[]>([]);
  const [fileName, setFileName] = useState('');
  const [sheetName, setSheetName] = useState('');
  const [missing, setMissing] = useState<string[]>([]);
  const [skipped, setSkipped] = useState(0);
  const [keyword, setKeyword] = useState('');
  const [parsing, setParsing] = useState(false);
  const [calcRow, setCalcRow] = useState<QuotationRow | null>(null);

  const handleFile = async (file: File) => {
    setParsing(true);
    try {
      const result = await parseQuotationFile(file);
      setRows(result.rows);
      setFileName(file.name);
      setSheetName(result.sheetName);
      setMissing(result.missing);
      setSkipped(result.skipped);
      setKeyword('');
      if (result.rows.length === 0) {
        message.warning('Excel 里没有可显示的报价数据（产品名称列全为空）');
      } else {
        message.success(`已加载「${file.name}」共 ${result.rows.length} 条报价`);
      }
    } catch (error) {
      message.error((error as Error).message || '解析失败');
    } finally {
      setParsing(false);
    }
  };

  const handleClear = () => {
    setRows([]);
    setFileName('');
    setSheetName('');
    setMissing([]);
    setSkipped(0);
    setKeyword('');
  };

  const filteredRows = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    if (!kw) return rows;
    return rows.filter((row) =>
      [row.productName, row.grade, row.spec, row.origin, row.manufacturer].some((value) =>
        value.toLowerCase().includes(kw),
      ),
    );
  }, [rows, keyword]);

  const columns = useMemo(() => buildQuotationColumns(setCalcRow), []);

  return (
    <PageContainer
      title="报价单"
      subTitle="上传客户报价单 Excel，自动加载为表格（产品名称、公斤价、等级、规格、产地、厂家）"
    >
      <Spin spinning={parsing}>
        <Upload.Dragger
          accept=".xlsx,.xls,.csv"
          showUploadList={false}
          disabled={parsing}
          beforeUpload={(file) => {
            void handleFile(file);
            return Upload.LIST_IGNORE;
          }}
        >
          <p className="ant-upload-drag-icon">
            <InboxOutlined />
          </p>
          <p className="ant-upload-text">点击或拖拽报价单 Excel 到此处</p>
          <p className="ant-upload-hint">
            支持 .xlsx / .xls / .csv，取第一个工作表；表头需包含：产品名称、公斤价、等级、规格、产地、厂家
          </p>
        </Upload.Dragger>
      </Spin>

      {missing.length > 0 && (
        <Alert
          type="warning"
          showIcon
          style={{ marginTop: 16 }}
          title={`以下列没有在表格里找到：${missing.join('、')}，对应单元格显示为空`}
        />
      )}

      {rows.length > 0 && (
        <Card style={{ marginTop: 16 }}>
          <div className="quotation-toolbar">
            <Space wrap>
              <Tag color="blue">{fileName}</Tag>
              {sheetName && <Tag>工作表：{sheetName}</Tag>}
              <Tag color="green">共 {rows.length} 条</Tag>
              {skipped > 0 && <Tag color="orange">跳过 {skipped} 行（产品名称为空）</Tag>}
            </Space>
            <Space wrap>
              <Input
                allowClear
                prefix={<SearchOutlined />}
                placeholder="搜索产品名称 / 等级 / 规格 / 产地 / 厂家"
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                style={{ width: 300 }}
              />
              <Button onClick={handleClear}>清空</Button>
            </Space>
          </div>

          <Table<QuotationRow>
            rowKey="id"
            columns={columns}
            dataSource={filteredRows}
            pagination={{
              defaultPageSize: 10,
              showSizeChanger: true,
              pageSizeOptions: ['10', '20', '50', '100'],
              showTotal: (total) => `共 ${total} 条`,
            }}
            scroll={{ x: 1020 }}
          />
        </Card>
      )}

      {calcRow && (
        <QuotationCalculatorModal
          key={calcRow.id}
          row={calcRow}
          onClose={() => setCalcRow(null)}
        />
      )}
    </PageContainer>
  );
}
