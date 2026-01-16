import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Form,
  Input,
  Switch,
  Button,
  Card,
  Space,
  TimePicker,
  message,
  Row,
  Col,
} from 'antd'
import dayjs from 'dayjs'
import { getStore, createStore, updateStore } from '@/api/store'

const { TextArea } = Input

const StoreEdit = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const isEdit = !!id

  useEffect(() => {
    if (isEdit) {
      loadStore()
    }
  }, [id])

  const loadStore = async () => {
    try {
      const store = await getStore(id)
      const [start, end] = (store.business_hours || '08:00-22:00').split('-')
      form.setFieldsValue({
        ...store,
        business_hours_range: [dayjs(start, 'HH:mm'), dayjs(end, 'HH:mm')],
      })
    } catch (error) {
      message.error('加载门店信息失败')
    }
  }

  const onFinish = async (values) => {
    setLoading(true)
    try {
      const data = {
        ...values,
        business_hours: values.business_hours_range
          ? `${values.business_hours_range[0].format('HH:mm')}-${values.business_hours_range[1].format('HH:mm')}`
          : '08:00-22:00',
      }
      delete data.business_hours_range

      if (isEdit) {
        await updateStore(id, data)
        message.success('更新成功')
      } else {
        await createStore(data)
        message.success('创建成功')
      }
      navigate('/stores')
    } catch (error) {
      // Error handled by interceptor
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>{isEdit ? '编辑门店' : '新增门店'}</h1>
      </div>

      <Card>
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{
            status: 1,
          }}
          style={{ maxWidth: 800 }}
        >
          <Form.Item
            name="name"
            label="门店名称"
            rules={[{ required: true, message: '请输入门店名称' }]}
          >
            <Input placeholder="请输入门店名称" />
          </Form.Item>

          <Form.Item
            name="address"
            label="门店地址"
            rules={[{ required: true, message: '请输入门店地址' }]}
          >
            <TextArea rows={2} placeholder="请输入详细地址" />
          </Form.Item>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="phone"
                label="联系电话"
                rules={[{ required: true, message: '请输入联系电话' }]}
              >
                <Input placeholder="请输入联系电话" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="business_hours_range"
                label="营业时间"
                rules={[{ required: true, message: '请选择营业时间' }]}
              >
                <TimePicker.RangePicker format="HH:mm" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item name="latitude" label="纬度">
                <Input placeholder="请输入纬度坐标" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="longitude" label="经度">
                <Input placeholder="请输入经度坐标" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="status" label="营业状态" valuePropName="checked">
            <Switch checkedChildren="营业中" unCheckedChildren="休息中" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                {isEdit ? '保存修改' : '创建门店'}
              </Button>
              <Button onClick={() => navigate('/stores')}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}

export default StoreEdit
