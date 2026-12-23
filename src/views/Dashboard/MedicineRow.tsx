import { Avatar, Space, Tag, Typography } from 'antd';
import type { Medicine } from '../../api';
import { avatarColor, formatMoney, LOW_STOCK_THRESHOLD } from '../../utils/constants';

interface MedicineRowProps {
  item: Medicine;
  showValue?: boolean;
}

/** 工作台里的一行药材摘要（库存预警 / 最近更新共用） */
export default function MedicineRow({ item, showValue = true }: MedicineRowProps) {
  const outOfStock = item.stock === 0;
  return (
    <div className="medicine-row">
      <Avatar style={{ backgroundColor: avatarColor(item.name), flexShrink: 0 }}>
        {item.name.slice(0, 1)}
      </Avatar>
      <div style={{ flex: 1, minWidth: 0 }}>
        <Space size={8}>
          <span>{item.name}</span>
          {outOfStock ? (
            <Tag color="error">已用完</Tag>
          ) : item.stock <= LOW_STOCK_THRESHOLD ? (
            <Tag color="warning">偏低</Tag>
          ) : null}
        </Space>
        <Typography.Text type="secondary" style={{ display: 'block', fontSize: 13 }}>
          库存 {item.stock} {item.unit} · 单价 {formatMoney(item.unitPrice)}/{item.unit}
        </Typography.Text>
      </div>
      {showValue && (
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <Typography.Text strong>{formatMoney(item.value)}</Typography.Text>
          <Typography.Text type="secondary" style={{ display: 'block', fontSize: 12 }}>
            更新时间 {item.updatedAt.slice(5, 16)}
          </Typography.Text>
        </div>
      )}
    </div>
  );
}
