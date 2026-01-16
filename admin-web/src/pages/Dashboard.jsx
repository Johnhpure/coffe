import { useState, useEffect } from 'react'
import { Row, Col, Card, Statistic, Table, DatePicker, Spin } from 'antd'
import {
  ShoppingOutlined,
  DollarOutlined,
  UserOutlined,
  CoffeeOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
} from '@ant-design/icons'
import ReactECharts from 'echarts-for-react'
import dayjs from 'dayjs'
import { getDashboardData, getSalesTrend, getTopProducts } from '@/api/dashboard'

const { RangePicker } = DatePicker

const Dashboard = () => {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    todayOrders: 0,
    todaySales: 0,
    totalUsers: 0,
    totalProducts: 0,
  })
  const [salesData, setSalesData] = useState([])
  const [topProducts, setTopProducts] = useState([])
  const [dateRange, setDateRange] = useState([dayjs().subtract(7, 'day'), dayjs()])

  useEffect(() => {
    loadDashboardData()
  }, [])

  useEffect(() => {
    loadSalesTrend()
  }, [dateRange])

  const loadDashboardData = async () => {
    setLoading(true)
    try {
      // Mock data for demonstration
      setStats({
        todayOrders: 128,
        todaySales: 8560.5,
        totalUsers: 3256,
        totalProducts: 45,
        orderGrowth: 12.5,
        salesGrowth: 8.3,
      })

      setTopProducts([
        { id: 1, name: '拿铁', sales: 156, amount: 4680 },
        { id: 2, name: '美式咖啡', sales: 132, amount: 2640 },
        { id: 3, name: '卡布奇诺', sales: 98, amount: 2940 },
        { id: 4, name: '焦糖玛奇朵', sales: 87, amount: 3045 },
        { id: 5, name: '摩卡', sales: 76, amount: 2660 },
      ])
    } catch (error) {
      console.error('Load dashboard failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadSalesTrend = async () => {
    try {
      // Mock data for demonstration
      const days = []
      const orders = []
      const sales = []

      for (let i = 6; i >= 0; i--) {
        days.push(dayjs().subtract(i, 'day').format('MM-DD'))
        orders.push(Math.floor(Math.random() * 100 + 50))
        sales.push(Math.floor(Math.random() * 5000 + 3000))
      }

      setSalesData({ days, orders, sales })
    } catch (error) {
      console.error('Load sales trend failed:', error)
    }
  }

  // 销售趋势图表配置
  const salesChartOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross' },
    },
    legend: {
      data: ['订单数', '销售额'],
    },
    xAxis: {
      type: 'category',
      data: salesData.days || [],
    },
    yAxis: [
      {
        type: 'value',
        name: '订单数',
        position: 'left',
      },
      {
        type: 'value',
        name: '销售额',
        position: 'right',
        axisLabel: {
          formatter: '¥{value}',
        },
      },
    ],
    series: [
      {
        name: '订单数',
        type: 'bar',
        data: salesData.orders || [],
        itemStyle: { color: '#00704A' },
      },
      {
        name: '销售额',
        type: 'line',
        yAxisIndex: 1,
        data: salesData.sales || [],
        itemStyle: { color: '#C39153' },
        smooth: true,
      },
    ],
  }

  // 热销商品表格列
  const topProductColumns = [
    {
      title: '排名',
      dataIndex: 'id',
      width: 60,
      render: (_, __, index) => (
        <span
          style={{
            display: 'inline-block',
            width: 24,
            height: 24,
            lineHeight: '24px',
            textAlign: 'center',
            borderRadius: '50%',
            backgroundColor: index < 3 ? '#00704A' : '#f0f0f0',
            color: index < 3 ? '#fff' : '#666',
            fontSize: 12,
          }}
        >
          {index + 1}
        </span>
      ),
    },
    {
      title: '商品名称',
      dataIndex: 'name',
    },
    {
      title: '销量',
      dataIndex: 'sales',
      render: (val) => `${val} 杯`,
    },
    {
      title: '销售额',
      dataIndex: 'amount',
      render: (val) => `¥${val.toFixed(2)}`,
    },
  ]

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
        <Spin size="large" />
      </div>
    )
  }

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>数据看板</h2>

      {/* 统计卡片 */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="今日订单"
              value={stats.todayOrders}
              prefix={<ShoppingOutlined style={{ color: '#00704A' }} />}
              suffix={
                <span style={{ fontSize: 14, color: '#52c41a' }}>
                  <ArrowUpOutlined /> {stats.orderGrowth}%
                </span>
              }
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="今日销售额"
              value={stats.todaySales}
              precision={2}
              prefix={<DollarOutlined style={{ color: '#C39153' }} />}
              suffix={
                <span style={{ fontSize: 14, color: '#52c41a' }}>
                  <ArrowUpOutlined /> {stats.salesGrowth}%
                </span>
              }
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="总用户数"
              value={stats.totalUsers}
              prefix={<UserOutlined style={{ color: '#1890ff' }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="商品总数"
              value={stats.totalProducts}
              prefix={<CoffeeOutlined style={{ color: '#722ed1' }} />}
            />
          </Card>
        </Col>
      </Row>

      {/* 图表区域 */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={16}>
          <Card
            title="销售趋势"
            extra={
              <RangePicker
                value={dateRange}
                onChange={setDateRange}
                allowClear={false}
              />
            }
          >
            <ReactECharts option={salesChartOption} style={{ height: 350 }} />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="热销商品 TOP5">
            <Table
              dataSource={topProducts}
              columns={topProductColumns}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default Dashboard
