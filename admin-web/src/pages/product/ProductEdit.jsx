import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Form,
  Input,
  InputNumber,
  Select,
  Switch,
  Button,
  Card,
  Space,
  Upload,
  message,
  Row,
  Col,
  Divider,
} from 'antd'
import { PlusOutlined, MinusCircleOutlined } from '@ant-design/icons'
import { getProduct, createProduct, updateProduct } from '@/api/product'
import { getCategories } from '@/api/category'

const { TextArea } = Input

const ProductEdit = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState([])
  const isEdit = !!id

  useEffect(() => {
    loadCategories()
    if (isEdit) {
      loadProduct()
    }
  }, [id])

  const loadCategories = async () => {
    try {
      const data = await getCategories()
      setCategories(Array.isArray(data) ? data : data.list || [])
    } catch (error) {
      setCategories([
        { id: 1, name: '经典咖啡' },
        { id: 2, name: '拿铁系列' },
        { id: 3, name: '特调饮品' },
      ])
    }
  }

  const loadProduct = async () => {
    try {
      const product = await getProduct(id)
      form.setFieldsValue({
        ...product,
        cup_sizes: product.specs?.cup_sizes || [],
        temperatures: product.specs?.temperatures || [],
        sugar_levels: product.specs?.sugar_levels || [],
      })
    } catch (error) {
      message.error('加载商品信息失败')
    }
  }

  const onFinish = async (values) => {
    setLoading(true)
    try {
      const data = {
        ...values,
        specs: {
          cup_sizes: values.cup_sizes || [],
          temperatures: values.temperatures || [],
          sugar_levels: values.sugar_levels || [],
        },
      }
      delete data.cup_sizes
      delete data.temperatures
      delete data.sugar_levels

      if (isEdit) {
        await updateProduct(id, data)
        message.success('更新成功')
      } else {
        await createProduct(data)
        message.success('创建成功')
      }
      navigate('/products')
    } catch (error) {
      // Error handled by interceptor
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>{isEdit ? '编辑商品' : '新增商品'}</h1>
      </div>

      <Card>
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{
            status: 1,
            is_new: false,
            is_hot: false,
            cup_sizes: [{ name: '中杯', price_delta: 0 }],
            temperatures: ['热', '冰'],
            sugar_levels: ['标准糖', '少糖', '无糖'],
          }}
          style={{ maxWidth: 800 }}
        >
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="name"
                label="商品名称"
                rules={[{ required: true, message: '请输入商品名称' }]}
              >
                <Input placeholder="请输入商品名称" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="category_id"
                label="所属分类"
                rules={[{ required: true, message: '请选择分类' }]}
              >
                <Select placeholder="请选择分类">
                  {categories.map((cat) => (
                    <Select.Option key={cat.id} value={cat.id}>
                      {cat.name}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="description"
            label="商品描述"
          >
            <TextArea rows={3} placeholder="请输入商品描述" />
          </Form.Item>

          <Form.Item
            name="image_url"
            label="商品图片"
          >
            <Input placeholder="请输入图片URL" />
          </Form.Item>

          <Row gutter={24}>
            <Col span={8}>
              <Form.Item
                name="base_price"
                label="基础价格"
                rules={[{ required: true, message: '请输入基础价格' }]}
              >
                <InputNumber
                  min={0}
                  precision={2}
                  prefix="¥"
                  style={{ width: '100%' }}
                  placeholder="0.00"
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="is_new" label="新品标签" valuePropName="checked">
                <Switch checkedChildren="是" unCheckedChildren="否" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="is_hot" label="热销标签" valuePropName="checked">
                <Switch checkedChildren="是" unCheckedChildren="否" />
              </Form.Item>
            </Col>
          </Row>

          <Divider orientation="left">规格设置</Divider>

          {/* 杯型规格 */}
          <Form.Item label="杯型规格">
            <Form.List name="cup_sizes">
              {(fields, { add, remove }) => (
                <>
                  {fields.map(({ key, name, ...restField }) => (
                    <Space key={key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                      <Form.Item
                        {...restField}
                        name={[name, 'name']}
                        rules={[{ required: true, message: '请输入杯型名称' }]}
                      >
                        <Input placeholder="杯型名称" style={{ width: 120 }} />
                      </Form.Item>
                      <Form.Item
                        {...restField}
                        name={[name, 'price_delta']}
                        rules={[{ required: true, message: '请输入加价' }]}
                      >
                        <InputNumber
                          placeholder="加价"
                          min={0}
                          precision={2}
                          prefix="¥"
                          style={{ width: 120 }}
                        />
                      </Form.Item>
                      {fields.length > 1 && (
                        <MinusCircleOutlined onClick={() => remove(name)} />
                      )}
                    </Space>
                  ))}
                  <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                    添加杯型
                  </Button>
                </>
              )}
            </Form.List>
          </Form.Item>

          {/* 温度选项 */}
          <Form.Item name="temperatures" label="温度选项">
            <Select mode="tags" placeholder="输入温度选项，按回车添加">
              <Select.Option value="热">热</Select.Option>
              <Select.Option value="冰">冰</Select.Option>
              <Select.Option value="常温">常温</Select.Option>
            </Select>
          </Form.Item>

          {/* 糖度选项 */}
          <Form.Item name="sugar_levels" label="糖度选项">
            <Select mode="tags" placeholder="输入糖度选项，按回车添加">
              <Select.Option value="标准糖">标准糖</Select.Option>
              <Select.Option value="少糖">少糖</Select.Option>
              <Select.Option value="半糖">半糖</Select.Option>
              <Select.Option value="无糖">无糖</Select.Option>
            </Select>
          </Form.Item>

          <Divider />

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                {isEdit ? '保存修改' : '创建商品'}
              </Button>
              <Button onClick={() => navigate('/products')}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}

export default ProductEdit
