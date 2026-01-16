import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Table,
  Button,
  Input,
  Select,
  Space,
  Tag,
  message,
  Card,
  Popconfirm,
} from 'antd'
import { PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { getCoupons, deleteCoupon } from '@/api/coupon'
import { COUPON_TYPE, COUPON_STATUS } from '@/config/constants'

const CouponList = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [coupons, setCoupons] = useState([])
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 })
  const [filters, setFilters] = useState({ keyword: '', type: '', status: '' })

  useEffect(() => {
    loadCoupons()
  }, [pagination.current, pagination.pageSize])

  const loadCoupons = async () => {
    setLoading(true)
    try {
      const params = {
        page: pagination.current,
        pageSize: pagination.pageSize,
        ...filters,
      }
      const data = await getCoupons(params)
      setCoupons(data.list || [])
      setPagination((prev) => ({ ...prev, total: data.total || 0 }))
    } catch (error) {
      // Mock data
      setCoupons([
        {
          id: 1,
          name: '新人优惠券',
          type: 1,
          discount_value: 10,
          min_amount: 30,
          start_time: '2024-01-01',
          end_time: '2024-12-31',
          total_count: 1000,
          used_count: 256,
          status: 1,
        },
        {
          id: 2,
          name: '周末特惠',
          type: 2,
          discount_value: 0.8,
          min_amount: 50,
          start_time: '2024-01-01',
          end_time: '2024-06-30',
          total_count: 500,
          used_count: 123,
          status: 1,
        },
        {
          id: 3,
          name: '免费美式券',
          type: 3,
          product_name: '美式咖啡',
          start_time: '2024-02-01',
          end_time: '2024-02-28',
          total_count: 100,
          used_count: 100,
          status: 2,
        },
      ])
      setPagination((prev) => ({ ...prev, total: 3 }))
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    setPagination((prev) => ({ ...prev, current: 1 }))
    loadCoupons()
  }

  const handleDelete = async (id) => {
    try {
      await deleteCoupon(id)
      message.success('删除成功')
      loadCoupons()
    } catch (error) {
      // Error handled by interceptor
    }
  }

  // 获取优惠券当前状态
  const getCouponStatus = (record) => {
    const now = dayjs()
    const start = dayjs(record.start_time)
    const end = dayjs(record.end_time)

    if (now.isBefore(start)) return 0 // 未开始
    if (now.isAfter(end)) return 2 // 已结束
    return 1 // 进行中
  }

  // 格式化优惠内容
  const formatDiscount = (record) => {
    switch (record.type) {
      case 1: // 满减券
        return `满${record.min_amount}减${record.discount_value}`
      case 2: // 折扣券
        return `${record.discount_value * 10}折 (满${record.min_amount}可用)`
      case 3: // 免费券
        return `免费${record.product_name || '商品'}`
      default:
        return '-'
    }
  }

  const columns = [
    {
      title: '优惠券名称',
      dataIndex: 'name',
      width: 150,
    },
    {
      title: '类型',
      dataIndex: 'type',
      width: 100,
      render: (type) => <Tag>{COUPON_TYPE[type]}</Tag>,
    },
    {
      title: '优惠内容',
      width: 180,
      render: (_, record) => formatDiscount(record),
    },
    {
      title: '有效期',
      width: 200,
      render: (_, record) => `${record.start_time} ~ ${record.end_time}`,
    },
    {
      title: '发放/使用',
      width: 120,
      render: (_, record) => `${record.used_count}/${record.total_count}`,
    },
    {
      title: '状态',
      width: 100,
      render: (_, record) => {
        const status = getCouponStatus(record)
        const statusInfo = COUPON_STATUS[status]
        return <Tag color={statusInfo.color}>{statusInfo.text}</Tag>
      },
    },
    {
      title: '操作',
      width: 150,
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => navigate(`/coupons/${record.id}`)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除该优惠券吗?"
            onConfirm={() => handleDelete(record.id)}
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div>
      <div className="page-header">
        <h1>优惠券管理</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate('/coupons/new')}
        >
          新增优惠券
        </Button>
      </div>

      <Card>
        <div className="table-toolbar">
          <Space wrap>
            <Input
              placeholder="搜索优惠券名称"
              prefix={<SearchOutlined />}
              value={filters.keyword}
              onChange={(e) => setFilters((prev) => ({ ...prev, keyword: e.target.value }))}
              onPressEnter={handleSearch}
              style={{ width: 180 }}
            />
            <Select
              placeholder="优惠券类型"
              allowClear
              value={filters.type || undefined}
              onChange={(val) => setFilters((prev) => ({ ...prev, type: val }))}
              style={{ width: 120 }}
            >
              {Object.entries(COUPON_TYPE).map(([key, val]) => (
                <Select.Option key={key} value={Number(key)}>
                  {val}
                </Select.Option>
              ))}
            </Select>
            <Button type="primary" onClick={handleSearch}>
              查询
            </Button>
          </Space>
        </div>

        <Table
          columns={columns}
          dataSource={coupons}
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

export default CouponList
