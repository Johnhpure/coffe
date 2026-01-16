import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Form,
  Input,
  InputNumber,
  Select,
  Button,
  Card,
  Space,
  DatePicker,
  message,
  Row,
  Col,
} from 'antd'
import dayjs from 'dayjs'
import { getCoupon, createCoupon, updateCoupon } from '@/api/coupon'
import { COUPON_TYPE } from '@/config/constants'

const { RangePicker } = DatePicker

const CouponEdit = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [couponType, setCouponType] = useState(1)
  const isEdit = !!id

  useEffect(() => {
    if (isEdit) {
      loadCoupon()
    }
  }, [id])

  const loadCoupon = async () => {
    try {
      const coupon = await getCoupon(id)
      setCouponType(coupon.type)
      form.setFieldsValue({
        ...coupon,
        date_range: [dayjs(coupon.start_time), dayjs(coupon.end_time)],
      })
    } catch (error) {
      message.error('加载优惠券信息失败')
    }
  }

  const onFinish = async (values) => {
    setLoading(true)
    try {
      const data = {
        ...values,
        start_time: values.date_range[0].format('YYYY-MM-DD'),
        end_time: values.date_range[1].format('YYYY-MM-DD'),
      }
      delete data.date_range

      if (isEdit) {
        await updateCoupon(id, data)
        message.success('更新成功')
      } else {
        await createCoupon(data)
        message.success('创建成功')
      }
      navigate('/coupons')
    } catch (error) {
      // Error handled by interceptor
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>{isEdit ? '编辑优惠券' : '新增优惠券'}</h1>
      </div>

      <Card>
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{
            type: 1,
            total_count: 100,
            per_user_limit: 1,
            min_amount: 0,
          }}
          style={{ maxWidth: 800 }}
        >
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="name"
                label="优惠券名称"
                rules={[{ required: true, message: '请输入优惠券名称' }]}
              >
                <Input placeholder="请输入优惠券名称" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="type"
                label="优惠券类型"
                rules={[{ required: true, message: '请选择优惠券类型' }]}
              >
                <Select onChange={(val) => setCouponType(val)}>
                  {Object.entries(COUPON_TYPE).map(([key, val]) => (
                    <Select.Option key={key} value={Number(key)}>
                      {val}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          {couponType === 1 && (
            <Row gutter={24}>
              <Col span={12}>
                <Form.Item
                  name="min_amount"
                  label="最低消费金额"
                  rules={[{ required: true, message: '请输入最低消费金额' }]}
                >
                  <InputNumber
                    min={0}
                    precision={2}
                    prefix="¥"
                    style={{ width: '100%' }}
                    placeholder="满多少可用"
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="discount_value"
                  label="减免金额"
                  rules={[{ required: true, message: '请输入减免金额' }]}
                >
                  <InputNumber
                    min={0}
                    precision={2}
                    prefix="¥"
                    style={{ width: '100%' }}
                    placeholder="减多少"
                  />
                </Form.Item>
              </Col>
            </Row>
          )}

          {couponType === 2 && (
            <Row gutter={24}>
              <Col span={12}>
                <Form.Item
                  name="min_amount"
                  label="最低消费金额"
                  rules={[{ required: true, message: '请输入最低消费金额' }]}
                >
                  <InputNumber
                    min={0}
                    precision={2}
                    prefix="¥"
                    style={{ width: '100%' }}
                    placeholder="满多少可用"
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="discount_value"
                  label="折扣比例"
                  rules={[{ required: true, message: '请输入折扣比例' }]}
                  extra="0.8 表示打8折"
                >
                  <InputNumber
                    min={0.1}
                    max={1}
                    step={0.1}
                    precision={2}
                    style={{ width: '100%' }}
                    placeholder="如：0.8"
                  />
                </Form.Item>
              </Col>
            </Row>
          )}

          {couponType === 3 && (
            <Form.Item
              name="product_id"
              label="免费商品"
              rules={[{ required: true, message: '请选择免费商品' }]}
            >
              <Select placeholder="请选择免费商品">
                <Select.Option value={1}>美式咖啡</Select.Option>
                <Select.Option value={2}>拿铁</Select.Option>
              </Select>
            </Form.Item>
          )}

          <Form.Item
            name="date_range"
            label="有效期"
            rules={[{ required: true, message: '请选择有效期' }]}
          >
            <RangePicker style={{ width: '100%' }} />
          </Form.Item>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="total_count"
                label="发放总量"
                rules={[{ required: true, message: '请输入发放总量' }]}
              >
                <InputNumber min={1} style={{ width: '100%' }} placeholder="优惠券总数" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="per_user_limit"
                label="每人限领"
                rules={[{ required: true, message: '请输入每人限领数量' }]}
              >
                <InputNumber min={1} style={{ width: '100%' }} placeholder="每人最多领取数量" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="description" label="使用说明">
            <Input.TextArea rows={3} placeholder="请输入优惠券使用说明（可选）" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                {isEdit ? '保存修改' : '创建优惠券'}
              </Button>
              <Button onClick={() => navigate('/coupons')}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}

export default CouponEdit
