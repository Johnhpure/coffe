import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Table,
  Button,
  Input,
  Space,
  Tag,
  Switch,
  message,
  Card,
  Popconfirm,
} from 'antd'
import { PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { getStores, deleteStore, updateStoreStatus } from '@/api/store'
import { STORE_STATUS } from '@/config/constants'

const StoreList = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [stores, setStores] = useState([])
  const [keyword, setKeyword] = useState('')

  useEffect(() => {
    loadStores()
  }, [])

  const loadStores = async () => {
    setLoading(true)
    try {
      const data = await getStores({ keyword })
      setStores(Array.isArray(data) ? data : data.list || [])
    } catch (error) {
      // Mock data
      setStores([
        {
          id: 1,
          name: '星巴克(万达店)',
          address: '北京市朝阳区万达广场B1层',
          phone: '010-12345678',
          business_hours: '08:00-22:00',
          status: 1,
          today_orders: 128,
          today_sales: 8560.5,
        },
        {
          id: 2,
          name: '星巴克(中心店)',
          address: '北京市海淀区中关村大街1号',
          phone: '010-87654321',
          business_hours: '07:00-23:00',
          status: 1,
          today_orders: 95,
          today_sales: 6230.0,
        },
        {
          id: 3,
          name: '星巴克(国贸店)',
          address: '北京市朝阳区国贸商城3层',
          phone: '010-11112222',
          business_hours: '09:00-21:00',
          status: 0,
          today_orders: 0,
          today_sales: 0,
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (id, checked) => {
    try {
      await updateStoreStatus(id, checked ? 1 : 0)
      message.success(checked ? '门店已开业' : '门店已休息')
      loadStores()
    } catch (error) {
      // Error handled by interceptor
    }
  }

  const handleDelete = async (id) => {
    try {
      await deleteStore(id)
      message.success('删除成功')
      loadStores()
    } catch (error) {
      // Error handled by interceptor
    }
  }

  const columns = [
    {
      title: '门店名称',
      dataIndex: 'name',
      width: 180,
    },
    {
      title: '地址',
      dataIndex: 'address',
      ellipsis: true,
    },
    {
      title: '联系电话',
      dataIndex: 'phone',
      width: 130,
    },
    {
      title: '营业时间',
      dataIndex: 'business_hours',
      width: 120,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status, record) => (
        <Switch
          checked={status === 1}
          checkedChildren="营业中"
          unCheckedChildren="休息中"
          onChange={(checked) => handleStatusChange(record.id, checked)}
        />
      ),
    },
    {
      title: '今日订单',
      dataIndex: 'today_orders',
      width: 100,
    },
    {
      title: '今日销售',
      dataIndex: 'today_sales',
      width: 120,
      render: (val) => <span style={{ color: '#00704A' }}>¥{val?.toFixed(2)}</span>,
    },
    {
      title: '操作',
      width: 150,
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => navigate(`/stores/${record.id}`)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除该门店吗?"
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
        <h1>门店管理</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate('/stores/new')}
        >
          新增门店
        </Button>
      </div>

      <Card>
        <div className="table-toolbar">
          <Space>
            <Input
              placeholder="搜索门店名称"
              prefix={<SearchOutlined />}
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onPressEnter={loadStores}
              style={{ width: 200 }}
            />
            <Button type="primary" onClick={loadStores}>
              查询
            </Button>
          </Space>
        </div>

        <Table
          columns={columns}
          dataSource={stores}
          rowKey="id"
          loading={loading}
          pagination={false}
        />
      </Card>
    </div>
  )
}

export default StoreList
