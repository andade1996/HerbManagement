import { AutoComplete, Form, Input, InputNumber, Modal, Space } from 'antd';
import { useEffect, useState } from 'react';
import type { Medicine, MedicineInput } from '../../api';
import { UNIT_OPTIONS } from '../../utils/constants';

interface MedicineFormModalProps {
  open: boolean;
  /** 传 null 表示新增，传药材表示编辑 */
  editing: Medicine | null;
  saving: boolean;
  onCancel: () => void;
  onSubmit: (values: MedicineInput) => void | Promise<void>;
}

/** 新增 / 编辑药材弹窗：只负责表单，保存动作交给父组件 */
export default function MedicineFormModal({
  open,
  editing,
  saving,
  onCancel,
  onSubmit,
}: MedicineFormModalProps) {
  const [form] = Form.useForm<MedicineInput>();
  const formUnit = Form.useWatch('unit', form);
  // 单位搜索词：为空时展示全部常用单位，输入时才过滤
  const [unitKeyword, setUnitKeyword] = useState('');

  useEffect(() => {
    if (!open) return;
    setUnitKeyword('');
    form.resetFields();
    if (editing) {
      form.setFieldsValue({
        name: editing.name,
        unit: editing.unit,
        unitPrice: editing.unitPrice,
        stock: editing.stock,
        remark: editing.remark,
      });
    } else {
      form.setFieldsValue({ unit: '份', stock: 0, unitPrice: 0, remark: '' });
    }
  }, [open, editing, form]);

  return (
    <Modal
      title={editing ? `编辑药材：${editing.name}` : '新增药材'}
      open={open}
      onOk={() => form.submit()}
      onCancel={onCancel}
      confirmLoading={saving}
      okText={editing ? '保存' : '创建'}
      cancelText="取消"
      forceRender
    >
      <Form<MedicineInput>
        form={form}
        layout="vertical"
        onFinish={onSubmit}
        style={{ marginTop: 16 }}
      >
        <Form.Item
          name="name"
          label="药材名称"
          rules={[{ required: true, whitespace: true, message: '请输入药材名称' }]}
        >
          <Input placeholder="如：当归、黄芪、枸杞" />
        </Form.Item>
        <Space.Compact block>
          <Form.Item
            name="unit"
            label="计量单位"
            style={{ flex: 1, marginRight: 12 }}
            rules={[{ required: true, whitespace: true, message: '请选择或输入计量单位' }]}
          >
            <AutoComplete
              options={UNIT_OPTIONS.filter(
                (unit) => !unitKeyword || unit.includes(unitKeyword),
              ).map((unit) => ({ value: unit }))}
              placeholder="如：份、克、盒"
              filterOption={false}
              onFocus={() => setUnitKeyword('')}
              onSearch={(text) => setUnitKeyword(text.trim())}
            />
          </Form.Item>
          <Form.Item
            name="unitPrice"
            label="单价"
            style={{ flex: 1 }}
            rules={[{ required: true, message: '请输入单价' }]}
          >
            <InputNumber
              min={0}
              precision={2}
              style={{ width: '100%' }}
              suffix="元"
              placeholder="每个单位多少钱"
            />
          </Form.Item>
        </Space.Compact>
        <Form.Item
          name="stock"
          label="库存数量"
          extra="例如填 10、单位选「份」，就是有 10 份库存"
          rules={[{ required: true, message: '请输入库存数量' }]}
        >
          <InputNumber
            min={0}
            precision={0}
            style={{ width: '100%' }}
            suffix={formUnit || '单位'}
            placeholder="有多少份"
          />
        </Form.Item>
        <Form.Item name="remark" label="备注">
          <Input placeholder="产地、规格等（选填）" />
        </Form.Item>
      </Form>
    </Modal>
  );
}
