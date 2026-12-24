import { CalculatorOutlined } from '@ant-design/icons';
import type { TableColumnsType } from 'antd';
import { Button, Typography } from 'antd';
import { formatMoney } from '../../utils/constants';
import type { QuotationRow } from './types';

/** 报价单表格列：产品名称、公斤价、等级、规格、产地、厂家 + 每行计算器 */
export function buildQuotationColumns(
  onCalculate: (row: QuotationRow) => void,
): TableColumnsType<QuotationRow> {
  return [
    {
      title: '序号',
      key: 'index',
      width: 70,
      align: 'center',
      render: (_, __, index) => index + 1,
    },
    {
      title: '产品名称',
      dataIndex: 'productName',
      key: 'productName',
      width: 180,
      ellipsis: true,
    },
    {
      title: '公斤价',
      dataIndex: 'kgPrice',
      key: 'kgPrice',
      width: 150,
      sorter: (a, b) => (a.kgPrice ?? -Infinity) - (b.kgPrice ?? -Infinity),
      render: (price: number | null) =>
        price === null ? (
          <Typography.Text type="secondary">-</Typography.Text>
        ) : (
          <Typography.Text strong>
            {formatMoney(price)}
            <Typography.Text type="secondary" style={{ fontWeight: 400 }}>
              {' '}
              / 公斤
            </Typography.Text>
          </Typography.Text>
        ),
    },
    {
      title: '等级',
      dataIndex: 'grade',
      key: 'grade',
      width: 100,
    },
    {
      title: '规格',
      dataIndex: 'spec',
      key: 'spec',
      width: 160,
      ellipsis: true,
    },
    {
      title: '产地',
      dataIndex: 'origin',
      key: 'origin',
      width: 140,
      ellipsis: true,
    },
    {
      title: '厂家',
      dataIndex: 'manufacturer',
      key: 'manufacturer',
      ellipsis: true,
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      align: 'center',
      fixed: 'right',
      render: (_, record) => (
        <Button
          type="link"
          size="small"
          icon={<CalculatorOutlined />}
          onClick={() => onCalculate(record)}
        >
          计算
        </Button>
      ),
    },
  ];
}
