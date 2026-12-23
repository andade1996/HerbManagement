import { Alert, Descriptions, Form, InputNumber, Modal, Space } from 'antd';
import { useEffect } from 'react';
import type { Medicine } from '../../api';
import { formatMoney, LOW_STOCK_THRESHOLD } from '../../utils/constants';

interface TakeModalProps {
  /** 传 null 表示弹窗关闭 */
  medicine: Medicine | null;
  taking: boolean;
  onCancel: () => void;
  onConfirm: (quantity: number) => void | Promise<void>;
}

interface TakeFormValues {
  quantity: number;
}

type PreviewType = 'info' | 'warning' | 'error';

interface TakePreview {
  type: PreviewType;
  text: string;
}

const round2 = (value: number) => Math.round(value * 100) / 100;

/** 取用预览：取 N 份后还剩多少份、还剩多少钱 */
function buildTakePreview(medicine: Medicine, quantity: number): TakePreview {
  if (quantity <= 0) {
    return { type: 'info', text: '请输入本次取用数量' };
  }
  if (quantity > medicine.stock) {
    return {
      type: 'error',
      text: `超过当前库存：最多只能取用 ${medicine.stock} ${medicine.unit}`,
    };
  }
  const remainingStock = medicine.stock - quantity;
  const takenValue = round2(quantity * medicine.unitPrice);
  const remainingValue = round2(remainingStock * medicine.unitPrice);
  const lowTip =
    remainingStock === 0
      ? '，库存已用完'
      : remainingStock <= LOW_STOCK_THRESHOLD
        ? '，库存偏低'
        : '';
  return {
    type: remainingStock <= LOW_STOCK_THRESHOLD ? 'warning' : 'info',
    text:
      `取用 ${quantity} ${medicine.unit}（价值 ${formatMoney(takenValue)}）后：` +
      `剩余 ${remainingStock} ${medicine.unit}，剩余价值 ${formatMoney(remainingValue)}${lowTip}`,
  };
}

/** 取用弹窗：展示当前库存、输入取用数量并实时预览剩余数量和剩余价值 */
export default function TakeModal({
  medicine,
  taking,
  onCancel,
  onConfirm,
}: TakeModalProps) {
  const [form] = Form.useForm<TakeFormValues>();
  const quantity = Number(Form.useWatch('quantity', form)) || 0;

  useEffect(() => {
    if (!medicine) return;
    form.resetFields();
    form.setFieldsValue({ quantity: 1 });
  }, [medicine, form]);

  const preview = medicine ? buildTakePreview(medicine, quantity) : null;
  const canSubmit = Boolean(medicine) && quantity > 0 && quantity <= (medicine?.stock ?? 0);

  return (
    <Modal
      title={medicine ? `取用药材：${medicine.name}` : '取用药材'}
      open={Boolean(medicine)}
      onOk={() => form.submit()}
      onCancel={onCancel}
      confirmLoading={taking}
      okText="确认取用"
      okButtonProps={{ disabled: !canSubmit }}
      cancelText="取消"
      forceRender
    >
      {medicine && (
        <Space orientation="vertical" size={14} style={{ width: '100%', marginTop: 12 }}>
          <Descriptions
            size="small"
            column={2}
            bordered
            items={[
              {
                key: 'stock',
                label: '当前库存',
                children: `${medicine.stock} ${medicine.unit}`,
              },
              {
                key: 'price',
                label: '单价',
                children: `${formatMoney(medicine.unitPrice)} / ${medicine.unit}`,
              },
              {
                key: 'value',
                label: '当前库存总值',
                children: formatMoney(medicine.value),
                span: 2,
              },
            ]}
          />
          <Form<TakeFormValues>
            form={form}
            layout="vertical"
            onFinish={(values) => onConfirm(values.quantity)}
          >
            <Form.Item
              name="quantity"
              label={`本次取用数量（${medicine.unit}）`}
              rules={[
                { required: true, message: '请输入取用数量' },
                {
                  validator: (_, value) =>
                    Number.isInteger(value) && value > 0 && value <= medicine.stock
                      ? Promise.resolve()
                      : Promise.reject(
                          new Error(`请输入 1 ~ ${medicine.stock} 之间的整数`),
                        ),
                },
              ]}
              style={{ marginBottom: 8 }}
            >
              <InputNumber
                min={1}
                precision={0}
                style={{ width: '100%' }}
                suffix={medicine.unit}
              />
            </Form.Item>
          </Form>
          {preview && <Alert type={preview.type} showIcon title={preview.text} />}
        </Space>
      )}
    </Modal>
  );
}
