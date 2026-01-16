import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Table,
  Button,
  Input,
  Select,
  Space,
  Tag,
  DatePicker,
  message,
  Card,
  Popconfirm,
} from 'antd'
import { SearchOutlined, EyeOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { getOrders, updateOrderStatus, cancelOrder } from '@/api/order'
import { ORDER_STATUS } from '@/config/constants'

const { RangePicker } = DatePicker

const OrderList = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [orders, setOrders] = useState([])
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 })
  const [filters, setFilters] = useState({
    orderNo: '',
    status: '',
    dateRange: null,
  })

  useEffect(() => {
    loadOrders()
  }, [pagination.current, pagination.pageSize])

  const loadOrders = async () => {
    setLoading(true)
    try {
      const params = {
        page: pagination.current,
        pageSize: pagination.pageSize,
        orderNo: filters.orderNo,
        status: filters.status,
        startDate: filters.dateRange?.[0]?.format('YYYY-MM-DD'),
        endDate: filters.dateRange?.[1]?.format('YYYY-MM-DD'),
      }
      const data = await getOrders(params)
      setOrders(data.list || [])
      setPagination((prev) => ({ ...prev, total: data.total || 0 }))
    } catch (error) {
      // Mock data
      setOrders([
        {
          id: 1,
          order_no: 'CF20240116001',
          user_name: '张三',
          store_name: '星巴克(万达店)',
          total_amount: 68.0,
          pay_amount: 58.0,
          status: 3,
          pickup_code: 'A088',
          created_at: '2024-01-16 10:30:00',
        },
        {
          id: 2,
          order_no: 'CF20240116002',
          user_name: '李四',
          store_name: '星巴克(中心店)',
          total_amount: 35.0,
          pay_amount: 35.0,
          status: 2,
          pickup_code: 'B012',
          created_at: '2024-01-16 11:15:00',
        },
        {
          id: 3,
          order_no: 'CF20240116003',
          user_name: '王五',
          store_name: '星巴克(万达店)',
          total_amount: 45.0,
          pay_amount: 45.0,
          status: 0,
          created_at: '2024-01-16 12:00:00',
        },
      ])
      setPagination((prev) => ({ ...prev, total: 3 }))
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    setPagination((prev) => ({ ...prev, current: 1 }))
    loadOrders()
  }

  const handleStatusChange = async (id, status) => {
    try {
      await updateOrderStatus(id, status)
      const statusText = ORDER_STATUS[status]?.text || '状态'
      message.success(`订单已更新为${statusText}`)
      loadOrders()
    } catch (error) {
      // Error handled by interceptor
    }
  }

  const handleCancel = async (id) => {
    try {
      await cancelOrder(id, '管理员取消')
      message.success('订单已取消')
      loadOrders()
    } catch (error) {
      // Error handled by interceptor
    }
  }

  // 获取可执行的操作按钮
  const getActionButtons = (record) => {
    const buttons = []
    const { status, id } = record

    // 查看详情始终显示
    buttons.push(
      <Button
        key="view"
        type="link"
        icon={<EyeOutlined />}
        onClick={() => navigate(`/orders/${id}`)}
      >
        详情
      </Button>
    )

    // 根据状态显示不同操作
    switch (status) {
      case 1: // 已支付 -> 开始制作
        buttons.push(
          <Button key="prepare" type="link" onClick={() => handleStatusChange(id, 2)}>
            开始制作
          </Button>
        )
        break
      case 2: // 制作中 -> 制作完成
        buttons.push(
          <Button key="ready" type="link" onClick={() => handleStatusChange(id, 3)}>
            制作完成
          </Button>
        )
        break
      case 3: // 待取餐 -> 已取餐
        buttons.push(
          <Button key="complete" type="link" onClick={() => handleStatusChange(id, 4)}>
            已取餐
          </Button>
        )
        break
    }

    // 未完成的订单可以取消
    if (status < 4) {
      buttons.push(
        <Popconfirm
          key="cancel"
          title="确定取消该订单吗?"
          onConfirm={() => handleCancel(id)}
        >
          <Button type="link" danger>
            取消
          </Button>
        </Popconfirm>
      )
    }

    return buttons
  }

  const columns = [
    {
      title: '订单号',
      dataIndex: 'order_no',
      width: 160,
    },
    {
      title: '用户',
      dataIndex: 'user_name',
      width: 100,
    },
    {
      title: '门店',
      dataIndex: 'store_name',
      width: 150,
    },
    {
      title: '实付金额',
      dataIndex: 'pay_amount',
      width: 100,
      render: (val) => <span style={{ color: '#00704A', fontWeight: 500 }}>¥{val?.toFixed(2)}</span>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status) => {
        const statusInfo = ORDER_STATUS[status] || { text: '未知', color: 'default' }
        return <Tag color={statusInfo.color}>{statusInfo.text}</Tag>
      },
    },
    {
      title: '取餐码',
      dataIndex: 'pickup_code',
      width: 100,
      render: (val) => val ? <Tag color="green">{val}</Tag> : '-',
    },
    {
      title: '下单时间',
      dataIndex: 'created_at',
      width: 160,
    },
    {
      title: '操作',
      width: 220,
      render: (_, record) => <Space>{getActionButtons(record)}</Space>,
    },
  ]

  return (
    <div>
      <div className="page-header">
        <h1>订单管理</h1>
      </div>

      <Card>
        <div className="table-toolbar">
          <Space wrap>
            <Input
              placeholder="搜索订单号"
              prefix={<SearchOutlined />}
              value={filters.orderNo}
              onChange={(e) => setFilters((prev) => ({ ...prev, orderNo: e.target.value }))}
              onPressEnter={handleSearch}
              style={{ width: 180 }}
            />
            <Select
              placeholder="订单状态"
              allowClear
              value={filters.status !== '' ? filters.status : undefined}
              onChange={(val) => setFilters((prev) => ({ ...prev, status: val }))}
              style={{ width: 120 }}
            >
              {Object.entries(ORDER_STATUS).map(([key, val]) => (
                <Select.Option key={key} value={Number(key)}>
                  {val.text}
                </Select.Option>
              ))}
            </Select>
            <RangePicker
              value={filters.dateRange}
              onChange={(dates) => setFilters((prev) => ({ ...prev, dateRange: dates }))}
            />
            <Button type="primary" onClick={handleSearch}>
              查询
            </Button>
          </Space>
        </div>

        <Table
          columns={columns}
          dataSource={orders}
          rowKey="id"
          loading={loading}
          pagination={{
            ...pagination,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条`,
            onChange: (page, pageSize) => setPagination({ ...pagination, current: page, pageSize }),
          }}
        />
      </Card>
    </div>
  )
}

export default OrderList
