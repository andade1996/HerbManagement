import type { ProColumns } from '@ant-design/pro-components';
import { Avatar, Space, Tag, Typography } from 'antd';
import type { Medicine } from '../../api';
import {
  avatarColor,
  formatMoney,
  LOW_STOCK_THRESHOLD,
  UNIT_OPTIONS,
} from '../../utils/constants';

const unitValueEnum = Object.fromEntries(
  UNIT_OPTIONS.map((unit) => [unit, { text: unit }]),
);

/** 药材表格展示列（操作列由页面自己拼接，因为需要调用接口） */
export const medicineColumns: ProColumns<Medicine>[] = [
  {
    title: '关键词',
    dataIndex: 'keyword',
    hideInTable: true,
    fieldProps: { placeholder: '药材名称 / 备注（如：当归、甘肃）' },
  },
  {
    title: '药材名称',
    dataIndex: 'name',
    search: false,
    width: 140,
    render: (_, record) => (
      <Space>
        <Avatar size="small" style={{ backgroundColor: avatarColor(record.name) }}>
          {record.name.slice(0, 1)}
        </Avatar>
        {record.name}
      </Space>
    ),
  },
  {
    title: '计量单位',
    dataIndex: 'unit',
    valueType: 'select',
    valueEnum: unitValueEnum,
    width: 90,
  },
  {
    title: '单价',
    dataIndex: 'unitPrice',
    search: false,
    sorter: true,
    width: 130,
    render: (_, record) => (
      <span>
        {formatMoney(record.unitPrice)}
        <Typography.Text type="secondary"> / {record.unit}</Typography.Text>
      </span>
    ),
  },
  {
    title: '库存数量',
    dataIndex: 'stock',
    search: false,
    sorter: true,
    width: 130,
    render: (_, record) => (
      <Space size={6}>
        <span style={{ fontWeight: record.stock <= LOW_STOCK_THRESHOLD ? 600 : 400 }}>
          {record.stock} {record.unit}
        </span>
        {record.stock === 0 ? (
          <Tag color="error">已用完</Tag>
        ) : record.stock <= LOW_STOCK_THRESHOLD ? (
          <Tag color="warning">偏低</Tag>
        ) : null}
      </Space>
    ),
  },
  {
    title: '库存总值',
    dataIndex: 'value',
    search: false,
    sorter: true,
    width: 115,
    render: (_, record) => (
      <Typography.Text strong>{formatMoney(record.value)}</Typography.Text>
    ),
  },
  {
    title: '备注',
    dataIndex: 'remark',
    search: false,
    ellipsis: true,
    width: 100,
  },
  {
    title: '更新时间',
    dataIndex: 'updatedAt',
    search: false,
    sorter: true,
    width: 155,
  },
];
