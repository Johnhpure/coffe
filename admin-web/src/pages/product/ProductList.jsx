import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Table,
  Button,
  Input,
  Select,
  Space,
  Tag,
  Image,
  Popconfirm,
  message,
  Card,
} from 'antd'
import { PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { getProducts, deleteProduct, updateProductStatus } from '@/api/product'
import { getCategories } from '@/api/category'
import { PRODUCT_STATUS } from '@/config/constants'

const ProductList = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 })
  const [filters, setFilters] = useState({ keyword: '', categoryId: '', status: '' })

  useEffect(() => {
    loadCategories()
    loadProducts()
  }, [pagination.current, pagination.pageSize])

  const loadCategories = async () => {
    try {
      const data = await getCategories()
      setCategories(Array.isArray(data) ? data : data.list || [])
    } catch (error) {
      // Mock data
      setCategories([
        { id: 1, name: '经典咖啡' },
        { id: 2, name: '拿铁系列' },
        { id: 3, name: '特调饮品' },
      ])
    }
  }

  const loadProducts = async () => {
    setLoading(true)
    try {
      const params = {
        page: pagination.current,
        pageSize: pagination.pageSize,
        ...filters,
      }
      const data = await getProducts(params)
      setProducts(data.list || [])
      setPagination((prev) => ({ ...prev, total: data.total || 0 }))
    } catch (error) {
      // Mock data
      setProducts([
        {
          id: 1,
          name: '拿铁',
          category_name: '拿铁系列',
          image_url: 'https://via.placeholder.com/60',
          base_price: 30,
          status: 1,
          created_at: '2024-01-01',
        },
        {
          id: 2,
          name: '美式咖啡',
          category_name: '经典咖啡',
          image_url: 'https://via.placeholder.com/60',
          base_price: 20,
          status: 1,
          created_at: '2024-01-02',
        },
      ])
      setPagination((prev) => ({ ...prev, total: 2 }))
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    setPagination((prev) => ({ ...prev, current: 1 }))
    loadProducts()
  }

  const handleDelete = async (id) => {
    try {
      await deleteProduct(id)
      message.success('删除成功')
      loadProducts()
    } catch (error) {
      // Error handled by interceptor
    }
  }

  const handleStatusChange = async (id, status) => {
    try {
      await updateProductStatus(id, status)
      message.success(status === 1 ? '上架成功' : '下架成功')
      loadProducts()
    } catch (error) {
      // Error handled by interceptor
    }
  }

  const columns = [
    {
      title: '商品图片',
      dataIndex: 'image_url',
      width: 80,
      render: (url) => (
        <Image
          src={url || 'https://via.placeholder.com/60'}
          width={60}
          height={60}
          style={{ objectFit: 'cover', borderRadius: 4 }}
          fallback="https://via.placeholder.com/60"
        />
      ),
    },
    {
      title: '商品名称',
      dataIndex: 'name',
      width: 150,
    },
    {
      title: '分类',
      dataIndex: 'category_name',
      width: 120,
    },
    {
      title: '基础价格',
      dataIndex: 'base_price',
      width: 100,
      render: (val) => <span style={{ color: '#00704A', fontWeight: 500 }}>¥{val?.toFixed(2)}</span>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status) => {
        const statusInfo = PRODUCT_STATUS[status] || { text: '未知', color: 'default' }
        return <Tag color={statusInfo.color}>{statusInfo.text}</Tag>
      },
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      width: 120,
    },
    {
      title: '操作',
      width: 200,
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => navigate(`/products/${record.id}`)}
          >
            编辑
          </Button>
          {record.status === 1 ? (
            <Popconfirm
              title="确定下架该商品吗?"
              onConfirm={() => handleStatusChange(record.id, 0)}
            >
              <Button type="link" danger>
                下架
              </Button>
            </Popconfirm>
          ) : (
            <Button type="link" onClick={() => handleStatusChange(record.id, 1)}>
              上架
            </Button>
          )}
          <Popconfirm
            title="确定删除该商品吗?"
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
        <h1>商品管理</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate('/products/new')}
        >
          新增商品
        </Button>
      </div>

      <Card>
        <div className="table-toolbar">
          <Space wrap>
            <Input
              placeholder="搜索商品名称"
              prefix={<SearchOutlined />}
              value={filters.keyword}
              onChange={(e) => setFilters((prev) => ({ ...prev, keyword: e.target.value }))}
              onPressEnter={handleSearch}
              style={{ width: 200 }}
            />
            <Select
              placeholder="选择分类"
              allowClear
              value={filters.categoryId || undefined}
              onChange={(val) => setFilters((prev) => ({ ...prev, categoryId: val }))}
              style={{ width: 150 }}
            >
              {categories.map((cat) => (
                <Select.Option key={cat.id} value={cat.id}>
                  {cat.name}
                </Select.Option>
              ))}
            </Select>
            <Select
              placeholder="商品状态"
              allowClear
              value={filters.status !== '' ? filters.status : undefined}
              onChange={(val) => setFilters((prev) => ({ ...prev, status: val }))}
              style={{ width: 120 }}
            >
              <Select.Option value={1}>上架</Select.Option>
              <Select.Option value={0}>下架</Select.Option>
            </Select>
            <Button type="primary" onClick={handleSearch}>
              查询
            </Button>
          </Space>
        </div>

        <Table
          columns={columns}
          dataSource={products}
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

export default ProductList
