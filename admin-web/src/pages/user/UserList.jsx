import { useState, useEffect } from 'react'
import {
  Table,
  Input,
  Space,
  Tag,
  Avatar,
  message,
  Card,
  Modal,
  Descriptions,
} from 'antd'
import { SearchOutlined, UserOutlined, EyeOutlined } from '@ant-design/icons'
import { getUsers, getUser, getUserOrders } from '@/api/user'

const UserList = () => {
  const [loading, setLoading] = useState(false)
  const [users, setUsers] = useState([])
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 })
  const [keyword, setKeyword] = useState('')
  const [detailModalVisible, setDetailModalVisible] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  const [userOrders, setUserOrders] = useState([])

  useEffect(() => {
    loadUsers()
  }, [pagination.current, pagination.pageSize])

  const loadUsers = async () => {
    setLoading(true)
    try {
      const params = {
        page: pagination.current,
        pageSize: pagination.pageSize,
        keyword,
      }
      const data = await getUsers(params)
      setUsers(data.list || [])
      setPagination((prev) => ({ ...prev, total: data.total || 0 }))
    } catch (error) {
      // Mock data
      setUsers([
        {
          id: 1,
          openid: 'oXXXX1',
          nickname: '张三',
          avatar_url: '',
          phone: '138****8888',
          order_count: 25,
          total_spent: 1256.5,
          created_at: '2024-01-01 10:00:00',
          last_order_at: '2024-01-16 10:30:00',
        },
        {
          id: 2,
          openid: 'oXXXX2',
          nickname: '李四',
          avatar_url: '',
          phone: '139****9999',
          order_count: 12,
          total_spent: 568.0,
          created_at: '2024-01-05 14:20:00',
          last_order_at: '2024-01-15 16:00:00',
        },
        {
          id: 3,
          openid: 'oXXXX3',
          nickname: '王五',
          avatar_url: '',
          phone: '137****7777',
          order_count: 8,
          total_spent: 320.0,
          created_at: '2024-01-10 09:30:00',
          last_order_at: '2024-01-14 11:00:00',
        },
      ])
      setPagination((prev) => ({ ...prev, total: 3 }))
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    setPagination((prev) => ({ ...prev, current: 1 }))
    loadUsers()
  }

  const handleViewDetail = async (user) => {
    setSelectedUser(user)
    setDetailModalVisible(true)
    try {
      const orders = await getUserOrders(user.id, { pageSize: 5 })
      setUserOrders(orders.list || [])
    } catch (error) {
      // Mock data
      setUserOrders([
        { id: 1, order_no: 'CF20240116001', pay_amount: 68.0, status: 4, created_at: '2024-01-16 10:30:00' },
        { id: 2, order_no: 'CF20240115002', pay_amount: 35.0, status: 4, created_at: '2024-01-15 14:00:00' },
      ])
    }
  }

  const columns = [
    {
      title: '用户',
      width: 200,
      render: (_, record) => (
        <Space>
          <Avatar src={record.avatar_url} icon={<UserOutlined />} />
          <div>
            <div style={{ fontWeight: 500 }}>{record.nickname || '微信用户'}</div>
            <div style={{ fontSize: 12, color: '#8c8c8c' }}>{record.phone || '-'}</div>
          </div>
        </Space>
      ),
    },
    {
      title: 'OpenID',
      dataIndex: 'openid',
      width: 120,
      ellipsis: true,
    },
    {
      title: '订单数',
      dataIndex: 'order_count',
      width: 100,
      sorter: (a, b) => a.order_count - b.order_count,
    },
    {
      title: '消费总额',
      dataIndex: 'total_spent',
      width: 120,
      render: (val) => <span style={{ color: '#00704A', fontWeight: 500 }}>¥{val?.toFixed(2)}</span>,
      sorter: (a, b) => a.total_spent - b.total_spent,
    },
    {
      title: '注册时间',
      dataIndex: 'created_at',
      width: 160,
    },
    {
      title: '最近下单',
      dataIndex: 'last_order_at',
      width: 160,
    },
    {
      title: '操作',
      width: 100,
      render: (_, record) => (
        <a onClick={() => handleViewDetail(record)}>
          <EyeOutlined /> 详情
        </a>
      ),
    },
  ]

  const orderColumns = [
    { title: '订单号', dataIndex: 'order_no' },
    { title: '金额', dataIndex: 'pay_amount', render: (val) => `¥${val?.toFixed(2)}` },
    { title: '状态', dataIndex: 'status', render: (val) => <Tag>{val === 4 ? '已完成' : '进行中'}</Tag> },
    { title: '时间', dataIndex: 'created_at' },
  ]

  return (
    <div>
      <div className="page-header">
        <h1>用户管理</h1>
      </div>

      <Card>
        <div className="table-toolbar">
          <Space>
            <Input
              placeholder="搜索用户昵称/手机号"
              prefix={<SearchOutlined />}
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onPressEnter={handleSearch}
              style={{ width: 220 }}
            />
            <a onClick={handleSearch}>查询</a>
          </Space>
        </div>

        <Table
          columns={columns}
          dataSource={users}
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

      {/* 用户详情弹窗 */}
      <Modal
        title="用户详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={null}
        width={700}
      >
        {selectedUser && (
          <>
            <Descriptions column={2} style={{ marginBottom: 24 }}>
              <Descriptions.Item label="用户昵称">{selectedUser.nickname || '微信用户'}</Descriptions.Item>
              <Descriptions.Item label="手机号">{selectedUser.phone || '-'}</Descriptions.Item>
              <Descriptions.Item label="OpenID">{selectedUser.openid}</Descriptions.Item>
              <Descriptions.Item label="注册时间">{selectedUser.created_at}</Descriptions.Item>
              <Descriptions.Item label="订单数">{selectedUser.order_count}</Descriptions.Item>
              <Descriptions.Item label="消费总额">
                <span style={{ color: '#00704A', fontWeight: 500 }}>
                  ¥{selectedUser.total_spent?.toFixed(2)}
                </span>
              </Descriptions.Item>
            </Descriptions>

            <h4 style={{ marginBottom: 12 }}>最近订单</h4>
            <Table
              columns={orderColumns}
              dataSource={userOrders}
              rowKey="id"
              size="small"
              pagination={false}
            />
          </>
        )}
      </Modal>
    </div>
  )
}

export default UserList
