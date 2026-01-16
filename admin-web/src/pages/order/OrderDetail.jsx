import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Card,
  Descriptions,
  Table,
  Tag,
  Button,
  Space,
  Timeline,
  Row,
  Col,
  Spin,
  message,
  Popconfirm,
  Modal,
  InputNumber,
  Input,
} from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'
import { getOrder, updateOrderStatus, cancelOrder, refundOrder } from '@/api/order'
import { ORDER_STATUS } from '@/config/constants'

const OrderDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [order, setOrder] = useState(null)
  const [refundModalVisible, setRefundModalVisible] = useState(false)
  const [refundAmount, setRefundAmount] = useState(0)
  const [refundReason, setRefundReason] = useState('')

  useEffect(() => {
    loadOrder()
  }, [id])

  const loadOrder = async () => {
    setLoading(true)
    try {
      const data = await getOrder(id)
      setOrder(data)
    } catch (error) {
      // Mock data
      setOrder({
        id: 1,
        order_no: 'CF20240116001',
        status: 3,
        pickup_code: 'A088',
        pickup_type: 1,
        user: {
          id: 1,
          nickname: '张三',
          phone: '138****8888',
        },
        store: {
          id: 1,
          name: '星巴克(万达店)',
          address: '北京市朝阳区万达广场B1层',
        },
        items: [
          { id: 1, product_name: '拿铁', specs: '大杯/热/少糖', quantity: 2, price: 35.0 },
          { id: 2, product_name: '美式咖啡', specs: '中杯/冰/无糖', quantity: 1, price: 20.0 },
        ],
        total_amount: 90.0,
        discount_amount: 10.0,
        pay_amount: 80.0,
        coupon_name: '新人优惠券',
        remark: '多加一份糖',
        created_at: '2024-01-16 10:30:00',
        paid_at: '2024-01-16 10:31:00',
        timeline: [
          { time: '2024-01-16 10:30:00', text: '订单创建' },
          { time: '2024-01-16 10:31:00', text: '支付成功' },
          { time: '2024-01-16 10:35:00', text: '开始制作' },
          { time: '2024-01-16 10:50:00', text: '制作完成，等待取餐' },
        ],
      })
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (status) => {
    try {
      await updateOrderStatus(id, status)
      message.success('订单状态已更新')
      loadOrder()
    } catch (error) {
      // Error handled by interceptor
    }
  }

  const handleCancel = async () => {
    try {
      await cancelOrder(id, '管理员取消')
      message.success('订单已取消')
      loadOrder()
    } catch (error) {
      // Error handled by interceptor
    }
  }

  const handleRefund = async () => {
    try {
      await refundOrder(id, refundAmount, refundReason)
      message.success('退款成功')
      setRefundModalVisible(false)
      loadOrder()
    } catch (error) {
      // Error handled by interceptor
    }
  }

  const itemColumns = [
    {
      title: '商品名称',
      dataIndex: 'product_name',
    },
    {
      title: '规格',
      dataIndex: 'specs',
    },
    {
      title: '数量',
      dataIndex: 'quantity',
      width: 80,
    },
    {
      title: '单价',
      dataIndex: 'price',
      width: 100,
      render: (val) => `¥${val?.toFixed(2)}`,
    },
    {
      title: '小计',
      width: 100,
      render: (_, record) => `¥${(record.price * record.quantity).toFixed(2)}`,
    },
  ]

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
        <Spin size="large" />
      </div>
    )
  }

  if (!order) {
    return <div>订单不存在</div>
  }

  const statusInfo = ORDER_STATUS[order.status] || { text: '未知', color: 'default' }

  return (
    <div>
      <div className="page-header">
        <Space>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/orders')}>
            返回列表
          </Button>
          <h1 style={{ margin: 0 }}>订单详情</h1>
        </Space>
        <Space>
          {order.status === 1 && (
            <Button type="primary" onClick={() => handleStatusChange(2)}>
              开始制作
            </Button>
          )}
          {order.status === 2 && (
            <Button type="primary" onClick={() => handleStatusChange(3)}>
              制作完成
            </Button>
          )}
          {order.status === 3 && (
            <Button type="primary" onClick={() => handleStatusChange(4)}>
              已取餐
            </Button>
          )}
          {order.status < 4 && (
            <Popconfirm title="确定取消该订单吗?" onConfirm={handleCancel}>
              <Button danger>取消订单</Button>
            </Popconfirm>
          )}
          {order.status >= 1 && order.status < 5 && (
            <Button onClick={() => {
              setRefundAmount(order.pay_amount)
              setRefundModalVisible(true)
            }}>
              退款
            </Button>
          )}
        </Space>
      </div>

      <Row gutter={16}>
        <Col span={16}>
          {/* 基本信息 */}
          <Card title="订单信息" style={{ marginBottom: 16 }}>
            <Descriptions column={2}>
              <Descriptions.Item label="订单号">{order.order_no}</Descriptions.Item>
              <Descriptions.Item label="订单状态">
                <Tag color={statusInfo.color}>{statusInfo.text}</Tag>
              </Descriptions.Item>
              {order.pickup_code && (
                <Descriptions.Item label="取餐码">
                  <Tag color="green" style={{ fontSize: 18, padding: '4px 12px' }}>
                    {order.pickup_code}
                  </Tag>
                </Descriptions.Item>
              )}
              <Descriptions.Item label="取餐方式">
                {order.pickup_type === 1 ? '到店自取' : '门店堂食'}
              </Descriptions.Item>
              <Descriptions.Item label="下单时间">{order.created_at}</Descriptions.Item>
              <Descriptions.Item label="支付时间">{order.paid_at || '-'}</Descriptions.Item>
            </Descriptions>
          </Card>

          {/* 商品信息 */}
          <Card title="商品明细" style={{ marginBottom: 16 }}>
            <Table
              columns={itemColumns}
              dataSource={order.items}
              rowKey="id"
              pagination={false}
              size="small"
            />
            <Descriptions column={1} style={{ marginTop: 16 }}>
              <Descriptions.Item label="商品总额">¥{order.total_amount?.toFixed(2)}</Descriptions.Item>
              {order.discount_amount > 0 && (
                <Descriptions.Item label={`优惠(${order.coupon_name || '优惠券'})`}>
                  <span style={{ color: '#ff4d4f' }}>-¥{order.discount_amount?.toFixed(2)}</span>
                </Descriptions.Item>
              )}
              <Descriptions.Item label="实付金额">
                <span style={{ color: '#00704A', fontSize: 18, fontWeight: 600 }}>
                  ¥{order.pay_amount?.toFixed(2)}
                </span>
              </Descriptions.Item>
            </Descriptions>
            {order.remark && (
              <div style={{ marginTop: 16, padding: '8px 12px', background: '#f5f5f5', borderRadius: 4 }}>
                <strong>备注：</strong>{order.remark}
              </div>
            )}
          </Card>

          {/* 用户信息 */}
          <Card title="用户信息" style={{ marginBottom: 16 }}>
            <Descriptions column={2}>
              <Descriptions.Item label="用户昵称">{order.user?.nickname}</Descriptions.Item>
              <Descriptions.Item label="联系电话">{order.user?.phone}</Descriptions.Item>
            </Descriptions>
          </Card>

          {/* 门店信息 */}
          <Card title="门店信息">
            <Descriptions column={1}>
              <Descriptions.Item label="门店名称">{order.store?.name}</Descriptions.Item>
              <Descriptions.Item label="门店地址">{order.store?.address}</Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        <Col span={8}>
          {/* 订单时间线 */}
          <Card title="订单进度">
            <Timeline
              items={order.timeline?.map((item) => ({
                children: (
                  <div>
                    <div style={{ color: '#8c8c8c', fontSize: 12 }}>{item.time}</div>
                    <div>{item.text}</div>
                  </div>
                ),
              }))}
            />
          </Card>
        </Col>
      </Row>

      {/* 退款弹窗 */}
      <Modal
        title="订单退款"
        open={refundModalVisible}
        onOk={handleRefund}
        onCancel={() => setRefundModalVisible(false)}
      >
        <div style={{ marginBottom: 16 }}>
          <label>退款金额：</label>
          <InputNumber
            value={refundAmount}
            onChange={setRefundAmount}
            min={0}
            max={order.pay_amount}
            precision={2}
            prefix="¥"
            style={{ width: 200 }}
          />
          <span style={{ marginLeft: 8, color: '#8c8c8c' }}>
            (最大 ¥{order.pay_amount?.toFixed(2)})
          </span>
        </div>
        <div>
          <label>退款原因：</label>
          <Input.TextArea
            value={refundReason}
            onChange={(e) => setRefundReason(e.target.value)}
            placeholder="请输入退款原因"
            rows={3}
          />
        </div>
      </Modal>
    </div>
  )
}

export default OrderDetail
