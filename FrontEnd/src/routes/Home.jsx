import { useContext, useEffect, useState } from 'react';
import {
  Result,
  Button,
  Table,
  Space,
  Modal,
  Form,
  Input,
  InputNumber,
  DatePicker,
  Popconfirm,
  Tag,
  Card,
  Descriptions,
  Empty,
  Select
} from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBook, faPlus, faPen, faTrash, faEye, faBuilding } from '@fortawesome/free-solid-svg-icons';
import dayjs from 'dayjs';

import ContentPanel from '../components/core/layout/ContentPanel';
import Api from '../helpers/core/Api';
import AuthContext from '../helpers/core/AuthContext';
import MessageContext from '../helpers/core/MessageContext';

const dateFormat = 'YYYY-MM-DD';

const buildPayload = (values, companyId, isUpdate = false) => ({
  name: values.name?.trim(),
  amount: Number(values.amount),
  date: values.date ? values.date.toISOString() : null,
  description: values.description?.trim() || undefined,
  ...(isUpdate ? {} : { company: companyId || values.company })
});

const Home = () => {
  const { logged } = useContext(AuthContext);
  const { loadingMsg, savedMsg, errorMsg } = useContext(MessageContext);

  const [loading, setLoading] = useState(false);
  const [expenses, setExpenses] = useState([]);
  const [form] = Form.useForm();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);

  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [isCompanyFormOpen, setIsCompanyFormOpen] = useState(false);
  const [companySubmitting, setCompanySubmitting] = useState(false);
  const [companyForm] = Form.useForm();

  const companyId = logged?.company?.id;

  const fetchExpenses = () => {
    setLoading(true);
    return Api.get('/expenses', { params: { sorter: '-date' } })
      .then(res => {
        const data = Array.isArray(res.data) ? res.data : [];
        setExpenses(data);
      })
      .catch(() => setExpenses([]))
      .finally(() => setLoading(false));
  };

  const fetchCompanies = () => {
    if (companyId) return Promise.resolve();

    return Api.get('/companies', { params: { sorter: 'name' } })
      .then(res => {
        const data = Array.isArray(res.data) ? res.data : [];
        setCompanies(data);
      })
      .catch(() => setCompanies([]));
  };

  useEffect(() => {
    fetchExpenses();
    fetchCompanies();
  }, [companyId]);

  const onAddClick = () => {
    setEditingExpense(null);
    form.resetFields();
    if (companyId) form.setFieldValue('company', companyId);
    setIsFormOpen(true);
  };

  const onEditClick = record => {
    setEditingExpense(record);
    form.setFieldsValue({
      name: record.name,
      amount: record.amount,
      description: record.description,
      date: record.date ? dayjs(record.date) : null,
      company: record?.company?.id
    });
    setIsFormOpen(true);
  };

  const onDetailsClick = record => {
    setSelectedExpense(record);
    setIsDetailsOpen(true);
  };

  const onDelete = record => {
    const msgKey = loadingMsg();
    return Api.delete(`/expenses/${record.id || record._id}`)
      .then(() => {
        savedMsg(msgKey, 'Spesa eliminata');
        return fetchExpenses();
      })
      .catch(err => errorMsg(msgKey, err));
  };

  const onSubmit = values => {
    const isUpdate = !!editingExpense;
    const payload = buildPayload(values, companyId, isUpdate);

    if (!isUpdate && !payload.company) return Promise.resolve();

    const msgKey = loadingMsg();
    setSubmitting(true);

    const request = editingExpense
      ? Api.patch(`/expenses/${editingExpense.id || editingExpense._id}`, payload)
      : Api.post('/expenses', payload);

    return request
      .then(() => {
        savedMsg(msgKey, editingExpense ? 'Spesa aggiornata' : 'Spesa creata');
        setIsFormOpen(false);
        form.resetFields();
        return fetchExpenses();
      })
      .catch(err => errorMsg(msgKey, err))
      .finally(() => setSubmitting(false));
  };

  const onCreateCompany = values => {
    const msgKey = loadingMsg();
    setCompanySubmitting(true);

    return Api.post('/companies', { name: values.name?.trim() })
      .then(async () => {
        savedMsg(msgKey, 'Company creata');
        setIsCompanyFormOpen(false);
        companyForm.resetFields();
        await fetchCompanies();
      })
      .catch(err => errorMsg(msgKey, err))
      .finally(() => setCompanySubmitting(false));
  };

  const columns = [
    {
      title: 'Nome',
      dataIndex: 'name',
      key: 'name',
      ellipsis: true
    },
    {
      title: 'Importo',
      dataIndex: 'amount',
      key: 'amount',
      width: 120,
      render: value => `€ ${Number(value || 0).toFixed(2)}`
    },
    {
      title: 'Data',
      dataIndex: 'date',
      key: 'date',
      width: 110,
      render: value => (value ? dayjs(value).format('DD/MM/YY') : '-')
    },
    {
      title: 'Descrizione',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
      responsive: ['md'],
      render: value => value || '-'
    },
    {
      title: 'Azioni',
      key: 'actions',
      width: 120,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button size="small" onClick={() => onDetailsClick(record)} icon={<FontAwesomeIcon icon={faEye} />} />
          <Button size="small" onClick={() => onEditClick(record)} icon={<FontAwesomeIcon icon={faPen} />} />
          <Popconfirm
            title="Vuoi eliminare questa spesa?"
            okText="Si"
            cancelText="No"
            onConfirm={() => onDelete(record)}
          >
            <Button size="small" danger icon={<FontAwesomeIcon icon={faTrash} />} />
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <ContentPanel title="Fullstack Test" loading={loading}>
      <Result
        icon={<FontAwesomeIcon icon={faBook} size="4x" className="text-primary" />}
        title="Expense and Income Diary"
        subTitle="Create an application to track daily expenses and incomes. Users should be able
        to add, read, update, and delete expense and income entries."
      />

      <Card
        title="Gestione Spese"
        styles={{ body: { padding: 0, overflowX: 'auto' } }}
        extra={
          <Space wrap>
            {!companyId ? (
              <Button
                size="small"
                icon={<FontAwesomeIcon icon={faBuilding} />}
                onClick={() => setIsCompanyFormOpen(true)}
              >
                Crea Company
              </Button>
            ) : null}
            <Button
              type="primary"
              size="small"
              icon={<FontAwesomeIcon icon={faPlus} />}
              onClick={onAddClick}
              disabled={!companyId && companies.length === 0}
            >
              Nuova Spesa
            </Button>
          </Space>
        }
      >
        {!companyId && companies.length === 0 ? (
          <div className="p-6">
            <Empty
              description="Nessuna company disponibile: crea prima una company per poter inserire spese."
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            >
              <Button
                type="primary"
                icon={<FontAwesomeIcon icon={faBuilding} />}
                onClick={() => setIsCompanyFormOpen(true)}
              >
                Crea la prima company
              </Button>
            </Empty>
          </div>
        ) : (
          <Table
            rowKey={record => record.id || record._id}
            columns={columns}
            dataSource={expenses}
            loading={loading}
            size="small"
            scroll={{ x: 'max-content' }}
            pagination={{ pageSize: 10, size: 'small', responsive: true }}
          />
        )}
      </Card>

      <Modal
        title={editingExpense ? 'Modifica spesa' : 'Nuova spesa'}
        open={isFormOpen}
        confirmLoading={submitting}
        onCancel={() => setIsFormOpen(false)}
        onOk={() => form.submit()}
        okText="Salva"
        width="min(520px, 95vw)"
        style={{ top: 24 }}
      >
        <Form form={form} layout="vertical" onFinish={onSubmit}>
          {!companyId ? (
            <Form.Item name="company" label="Company" rules={[{ required: true, message: 'Campo obbligatorio' }]}>
              <Select
                placeholder="Seleziona una company"
                options={companies.map(c => ({ value: c.id || c._id, label: c.name }))}
                showSearch
                optionFilterProp="label"
              />
            </Form.Item>
          ) : null}

          <Form.Item name="name" label="Nome" rules={[{ required: true, message: 'Campo obbligatorio' }]}>
            <Input placeholder="Es. Spesa supermercato" maxLength={255} />
          </Form.Item>

          <Form.Item name="amount" label="Importo" rules={[{ required: true, message: 'Campo obbligatorio' }]}>
            <InputNumber className="w-full" min={0} step={0.01} precision={2} placeholder="0.00" />
          </Form.Item>

          <Form.Item name="date" label="Data" rules={[{ required: true, message: 'Campo obbligatorio' }]}>
            <DatePicker className="w-full" format={dateFormat} />
          </Form.Item>

          <Form.Item name="description" label="Descrizione">
            <Input.TextArea rows={4} maxLength={512} placeholder="Descrizione opzionale" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Nuova company"
        open={isCompanyFormOpen}
        confirmLoading={companySubmitting}
        onCancel={() => setIsCompanyFormOpen(false)}
        onOk={() => companyForm.submit()}
        okText="Crea"
        width="min(520px, 95vw)"
        style={{ top: 24 }}
      >
        <Form form={companyForm} layout="vertical" onFinish={onCreateCompany}>
          <Form.Item name="name" label="Nome company" rules={[{ required: true, message: 'Campo obbligatorio' }]}>
            <Input placeholder="Es. MEB Labs" maxLength={128} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Dettaglio spesa"
        open={isDetailsOpen}
        onCancel={() => setIsDetailsOpen(false)}
        footer={null}
        width="min(520px, 95vw)"
        style={{ top: 24 }}
      >
        {selectedExpense ? (
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="Nome">{selectedExpense.name}</Descriptions.Item>
            <Descriptions.Item label="Importo">
              <Tag color="blue">{Number(selectedExpense.amount || 0).toFixed(2)} EUR</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Data">
              {selectedExpense.date ? dayjs(selectedExpense.date).format('DD/MM/YYYY HH:mm') : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="Descrizione">{selectedExpense.description || '-'}</Descriptions.Item>
          </Descriptions>
        ) : null}
      </Modal>
    </ContentPanel>
  );
};

export default Home;
