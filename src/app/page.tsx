'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { ArrowUp, ArrowDown, Plus, Check, Trash2, Calendar, FileText, Phone, Image as ImageIcon, X, ZoomIn, DollarSign, History, Search, TrendingUp, TrendingDown, Wallet } from 'lucide-react'

interface Payment {
  id: string
  amount: number
  type: 'PRINCIPAL' | 'INTEREST' // PRINCIPAL = pokok, INTEREST = bunga
  description?: string
  date: string
}

interface Transaction {
  id: string
  type: 'DEBT' | 'RECEIVABLE'
  personName: string
  phoneNumber?: string
  ktpImageUrl?: string
  amount: number
  description?: string
  dueDate?: string
  status: 'PENDING' | 'PAID'
  payments: Payment[] // Array pembayaran
  createdAt: string
  updatedAt: string
}

const STORAGE_KEY = 'hutang-piutang-transactions'
const APP_VERSION = '5.0.0' // Versi dengan filter periode

export default function Home() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false)
  const [ktpPreview, setKtpPreview] = useState<string | null>(null)
  const [selectedKtpImage, setSelectedKtpImage] = useState<string | null>(null)
  const [isKtpModalOpen, setIsKtpModalOpen] = useState(false)
  const [selectedTransactionId, setSelectedTransactionId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [periodFilter, setPeriodFilter] = useState<'all' | 'today' | 'month' | 'year' | 'custom'>('all')
  const [customDateFrom, setCustomDateFrom] = useState('')
  const [customDateTo, setCustomDateTo] = useState('')
  const [formData, setFormData] = useState({
    type: 'DEBT' as 'DEBT' | 'RECEIVABLE',
    personName: '',
    phoneNumber: '',
    ktpImageUrl: '',
    amount: '',
    description: '',
    dueDate: ''
  })
  const [paymentFormData, setPaymentFormData] = useState({
    amount: '',
    type: 'INTEREST' as 'PRINCIPAL' | 'INTEREST',
    description: ''
  })

  console.log('🚀 App loaded - Version:', APP_VERSION)
  console.log('🔍 Search and summaries enabled')

  useEffect(() => {
    loadTransactions()
  }, [])

  useEffect(() => {
    if (!loading) {
      saveTransactions()
    }
  }, [transactions])

  const loadTransactions = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      console.log('📖 Loading from localStorage:', saved ? 'Found data' : 'No data')
      if (saved) {
        const data = JSON.parse(saved)
        const migratedData = data.map((t: any) => ({
          ...t,
          payments: t.payments || []
        }))
        console.log('📊 Loaded transactions:', migratedData.length, 'items')
        setTransactions(migratedData)
      }
    } catch (error) {
      console.error('❌ Error loading transactions:', error)
    } finally {
      setLoading(false)
    }
  }

  const saveTransactions = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions))
      console.log('💾 Saved to localStorage:', transactions.length, 'items')
    } catch (error) {
      console.error('❌ Error saving transactions:', error)
    }
  }

  const handleKtpUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        const base64String = reader.result as string
        setKtpPreview(base64String)
        setFormData({ ...formData, ktpImageUrl: base64String })
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveKtp = () => {
    setKtpPreview(null)
    setFormData({ ...formData, ktpImageUrl: '' })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.type || !formData.personName || !formData.amount) {
      alert('❌ Mohon isi semua field yang wajib ditandai dengan *')
      return
    }

    const newTransaction: Transaction = {
      id: Date.now().toString(),
      type: formData.type,
      personName: formData.personName,
      phoneNumber: formData.phoneNumber || undefined,
      ktpImageUrl: formData.ktpImageUrl || undefined,
      amount: parseFloat(formData.amount),
      description: formData.description || undefined,
      dueDate: formData.dueDate || undefined,
      status: 'PENDING',
      payments: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    setTransactions([newTransaction, ...transactions])

    setIsDialogOpen(false)
    setKtpPreview(null)
    setFormData({
      type: 'DEBT',
      personName: '',
      phoneNumber: '',
      ktpImageUrl: '',
      amount: '',
      description: '',
      dueDate: ''
    })

    alert('✅ Transaksi berhasil disimpan!')
  }

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedTransactionId || !paymentFormData.amount) {
      alert('❌ Mohon isi jumlah pembayaran')
      return
    }

    const newPayment: Payment = {
      id: Date.now().toString(),
      amount: parseFloat(paymentFormData.amount),
      type: paymentFormData.type,
      description: paymentFormData.description || undefined,
      date: new Date().toISOString()
    }

    setTransactions(
      transactions.map(t => {
        if (t.id === selectedTransactionId) {
          const updatedPayments = [...t.payments, newPayment]
          const totalPaid = updatedPayments.reduce((sum, p) => sum + p.amount, 0)
          const isFullyPaid = totalPaid >= t.amount

          return {
            ...t,
            payments: updatedPayments,
            status: isFullyPaid ? 'PAID' : 'PENDING',
            updatedAt: new Date().toISOString()
          }
        }
        return t
      })
    )

    setIsPaymentDialogOpen(false)
    setSelectedTransactionId(null)
    setPaymentFormData({ amount: '', type: 'INTEREST', description: '' })
    alert('✅ Pembayaran berhasil dicatat!')
  }

  const handleToggleStatus = (id: string) => {
    setTransactions(
      transactions.map(t =>
        t.id === id
          ? { ...t, status: 'PAID' as 'PENDING' | 'PAID', updatedAt: new Date().toISOString() }
          : t
      )
    )
  }

  const handleDeletePayment = (transactionId: string, paymentId: string) => {
    if (confirm('Yakin ingin menghapus pembayaran ini?')) {
      setTransactions(
        transactions.map(t => {
          if (t.id === transactionId) {
            const updatedPayments = t.payments.filter(p => p.id !== paymentId)
            const totalPaid = updatedPayments.reduce((sum, p) => sum + p.amount, 0)
            const isFullyPaid = totalPaid >= t.amount

            return {
              ...t,
              payments: updatedPayments,
              status: isFullyPaid ? 'PAID' : 'PENDING',
              updatedAt: new Date().toISOString()
            }
          }
          return t
        })
      )
    }
  }

  const handleDelete = (id: string) => {
    if (confirm('Yakin ingin menghapus transaksi ini?')) {
      setTransactions(transactions.filter(t => t.id !== id))
    }
  }

  // Filter payments based on period
  const filterPaymentsByPeriod = (payments: Payment[]): Payment[] => {
    if (periodFilter === 'all') return payments

    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())

    return payments.filter(payment => {
      const paymentDate = new Date(payment.date)

      switch (periodFilter) {
        case 'today':
          return paymentDate.toDateString() === today.toDateString()

        case 'month':
          return (
            paymentDate.getMonth() === now.getMonth() &&
            paymentDate.getFullYear() === now.getFullYear()
          )

        case 'year':
          return paymentDate.getFullYear() === now.getFullYear()

        case 'custom':
          if (!customDateFrom || !customDateTo) return true
          const fromDate = new Date(customDateFrom)
          const toDate = new Date(customDateTo)
          toDate.setHours(23, 59, 59, 999)
          return paymentDate >= fromDate && paymentDate <= toDate

        default:
          return true
      }
    })
  }

  // Get filtered payments for calculations
  const getFilteredPayments = (transactions: Transaction[], type: 'DEBT' | 'RECEIVABLE'): Payment[] => {
    const filtered = transactions.filter(t => t.type === type)
    const allPayments = filtered.flatMap(t => t.payments)
    return filterPaymentsByPeriod(allPayments)
  }

  // Filter transactions based on search
  const filteredTransactions = transactions.filter(t =>
    t.personName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (t.phoneNumber && t.phoneNumber.includes(searchQuery)) ||
    (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  const debts = transactions.filter(t => t.type === 'DEBT')
  const receivables = transactions.filter(t => t.type === 'RECEIVABLE')
  const pendingDebts = debts.filter(t => t.status === 'PENDING')
  const pendingReceivables = receivables.filter(t => t.status === 'PENDING')

  // Get filtered payments based on period
  const filteredReceivablePayments = getFilteredPayments(receivables, 'RECEIVABLE')
  const filteredDebtPayments = getFilteredPayments(debts, 'DEBT')

  // Calculate summaries based on filtered payments
  const totalMoneyIn = filteredReceivablePayments.reduce((sum, p) => sum + p.amount, 0)
  const totalMoneyOut = filteredDebtPayments.reduce((sum, p) => sum + p.amount, 0)
  const totalInterestIn = filteredReceivablePayments
    .filter(p => p.type === 'INTEREST')
    .reduce((sum, p) => sum + p.amount, 0)
  const netBalance = totalMoneyIn - totalMoneyOut

  const getPeriodLabel = () => {
    switch (periodFilter) {
      case 'today':
        return 'Hari Ini'
      case 'month':
        return 'Bulan Ini'
      case 'year':
        return 'Tahun Ini'
      case 'custom':
        if (customDateFrom && customDateTo) {
          return `${formatDate(customDateFrom)} - ${formatDate(customDateTo)}`
        }
        return 'Custom Range'
      default:
        return 'Semua Waktu'
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const formatPhoneNumber = (phone?: string) => {
    if (!phone) return ''
    return phone.startsWith('0') ? phone : '0' + phone
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  const TransactionCard = ({ transaction }: { transaction: Transaction }) => {
    const totalPaid = transaction.payments.reduce((sum, p) => sum + p.amount, 0)
    const remainingAmount = transaction.amount - totalPaid
    const isFullyPaid = remainingAmount <= 0

    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex flex-col gap-4">
            {transaction.ktpImageUrl && (
              <div
                className="relative w-full h-40 bg-muted rounded-lg overflow-hidden cursor-pointer group"
                onClick={() => {
                  setSelectedKtpImage(transaction.ktpImageUrl!)
                  setIsKtpModalOpen(true)
                }}
              >
                <img
                  src={transaction.ktpImageUrl}
                  alt="KTP"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <ZoomIn className="h-8 w-8 text-white" />
                </div>
              </div>
            )}
            <div>
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <h3 className="font-semibold truncate">{transaction.personName}</h3>
                <Badge variant={isFullyPaid ? 'default' : 'secondary'}>
                  {isFullyPaid ? 'Lunas' : 'Belum Lunas'}
                </Badge>
              </div>
              <div className="space-y-1">
                <p className="text-2xl font-bold text-foreground">
                  {formatCurrency(transaction.amount)}
                </p>
                {totalPaid > 0 && (
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between text-muted-foreground">
                      <span>📝 Sudah dibayar:</span>
                      <span className="font-semibold text-primary">{formatCurrency(totalPaid)}</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>💰 Sisa hutang:</span>
                      <span className={`font-semibold ${remainingAmount > 0 ? 'text-destructive' : 'text-green-600'}`}>
                        {formatCurrency(Math.max(0, remainingAmount))}
                      </span>
                    </div>
                  </div>
                )}
              </div>
              {transaction.phoneNumber && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2 mt-2">
                  <Phone className="h-4 w-4" />
                  <span>{formatPhoneNumber(transaction.phoneNumber)}</span>
                </div>
              )}
              {transaction.description && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                  <FileText className="h-4 w-4" />
                  <span className="line-clamp-1">{transaction.description}</span>
                </div>
              )}
              {transaction.dueDate && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>Jatuh Tempo: {formatDate(transaction.dueDate)}</span>
                </div>
              )}
            </div>

            {transaction.payments.length > 0 && (
              <div className="border-t pt-3">
                <div className="flex items-center gap-2 mb-2 text-sm font-semibold">
                  <History className="h-4 w-4" />
                  <span>Riwayat Pembayaran ({transaction.payments.length})</span>
                </div>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {transaction.payments.map((payment) => (
                    <div key={payment.id} className="flex items-center justify-between text-sm bg-muted/50 rounded p-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            {payment.type === 'INTEREST' ? 'Bunga' : 'Pokok'}
                          </Badge>
                          <span className="font-semibold">{formatCurrency(payment.amount)}</span>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {formatDate(payment.date)}
                          {payment.description && ` • ${payment.description}`}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeletePayment(transaction.id, payment.id)}
                        className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-2">
              {!isFullyPaid && (
                <Button
                  size="sm"
                  variant="default"
                  onClick={() => {
                    setSelectedTransactionId(transaction.id)
                    setIsPaymentDialogOpen(true)
                  }}
                  className="flex-1"
                >
                  <DollarSign className="h-4 w-4 mr-1" />
                  Bayar
                </Button>
              )}
              {transaction.status === 'PENDING' && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleToggleStatus(transaction.id)}
                  className="flex-1"
                >
                  <Check className="h-4 w-4 mr-1" />
                  Lunas
                </Button>
              )}
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleDelete(transaction.id)}
                className="text-destructive hover:text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-background to-secondary/20">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 md:py-6 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">Catatan Hutang Piutang</h1>
              <p className="text-sm md:text-base text-muted-foreground mt-1">
                Kelola hutang, piutang, dan pembayaran parsial
              </p>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button size="lg" className="gap-2">
                  <Plus className="h-5 w-5" />
                  <span className="hidden sm:inline">Tambah Baru</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Tambah Transaksi Baru</DialogTitle>
                  <DialogDescription>
                    Catat hutang atau piutang baru
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="type">Jenis Transaksi</Label>
                      <Select
                        value={formData.type}
                        onValueChange={(value: 'DEBT' | 'RECEIVABLE') =>
                          setFormData({ ...formData, type: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="DEBT">
                            <div className="flex items-center gap-2">
                              <ArrowDown className="h-4 w-4 text-destructive" />
                              Hutang (Dipinjam)
                            </div>
                          </SelectItem>
                          <SelectItem value="RECEIVABLE">
                            <div className="flex items-center gap-2">
                              <ArrowUp className="h-4 w-4 text-primary" />
                              Piutang (Dipinjamkan)
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="personName">Nama Orang *</Label>
                      <Input
                        id="personName"
                        value={formData.personName}
                        onChange={(e) =>
                          setFormData({ ...formData, personName: e.target.value })
                        }
                        placeholder="Contoh: Budi"
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="phoneNumber">Nomor HP (Opsional)</Label>
                      <Input
                        id="phoneNumber"
                        type="tel"
                        value={formData.phoneNumber}
                        onChange={(e) =>
                          setFormData({ ...formData, phoneNumber: e.target.value })
                        }
                        placeholder="Contoh: 81234567890"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="amount">Jumlah Uang (Rp) *</Label>
                      <Input
                        id="amount"
                        type="number"
                        step="1000"
                        value={formData.amount}
                        onChange={(e) =>
                          setFormData({ ...formData, amount: e.target.value })
                        }
                        placeholder="Contoh: 1000000"
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="dueDate">Tanggal Jatuh Tempo (Opsional)</Label>
                      <Input
                        id="dueDate"
                        type="date"
                        value={formData.dueDate}
                        onChange={(e) =>
                          setFormData({ ...formData, dueDate: e.target.value })
                        }
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="ktpImage">Foto KTP (Opsional)</Label>
                      <div className="space-y-2">
                        {ktpPreview ? (
                          <div className="relative">
                            <img
                              src={ktpPreview}
                              alt="KTP Preview"
                              className="w-full h-48 object-cover rounded-lg border"
                            />
                            <Button
                              type="button"
                              size="sm"
                              variant="destructive"
                              className="absolute top-2 right-2"
                              onClick={handleRemoveKtp}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ) : (
                          <div className="border-2 border-dashed rounded-lg p-6 text-center hover:border-primary/50 transition-colors">
                            <input
                              id="ktpImage"
                              type="file"
                              accept="image/*"
                              onChange={handleKtpUpload}
                              className="hidden"
                            />
                            <label
                              htmlFor="ktpImage"
                              className="cursor-pointer flex flex-col items-center gap-2"
                            >
                              <ImageIcon className="h-8 w-8 text-muted-foreground" />
                              <span className="text-sm text-muted-foreground">
                                Klik untuk upload foto KTP
                              </span>
                            </label>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="description">Keterangan (Opsional)</Label>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) =>
                          setFormData({ ...formData, description: e.target.value })
                        }
                        placeholder="Contoh: Modal usaha"
                        rows={3}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="submit">Simpan</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Period Filter */}
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <Select
              value={periodFilter}
              onValueChange={(value: 'all' | 'today' | 'month' | 'year' | 'custom') => {
                setPeriodFilter(value)
                if (value !== 'custom') {
                  setCustomDateFrom('')
                  setCustomDateTo('')
                }
              }}
            >
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Periode" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Waktu</SelectItem>
                <SelectItem value="today">Hari Ini</SelectItem>
                <SelectItem value="month">Bulan Ini</SelectItem>
                <SelectItem value="year">Tahun Ini</SelectItem>
                <SelectItem value="custom">Custom Range</SelectItem>
              </SelectContent>
            </Select>

            {periodFilter === 'custom' && (
              <div className="flex gap-2 items-center">
                <Input
                  type="date"
                  value={customDateFrom}
                  onChange={(e) => setCustomDateFrom(e.target.value)}
                  className="w-full sm:w-[140px]"
                />
                <span className="text-muted-foreground">-</span>
                <Input
                  type="date"
                  value={customDateTo}
                  onChange={(e) => setCustomDateTo(e.target.value)}
                  className="w-full sm:w-[140px]"
                />
              </div>
            )}
          </div>

          {/* Search Bar */}
          <div className="relative flex-1 sm:max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Cari berdasarkan nama, nomor HP, atau keterangan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
            {searchQuery && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setSearchQuery('')}
                className="absolute right-1 top-1/2 transform -translate-y-1/2 h-8"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-6 md:py-8">
        {/* Financial Summary Cards */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Ringkasan Keuangan - {getPeriodLabel()}
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Uang Masuk
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-2xl md:text-3xl font-bold text-green-600">
                {formatCurrency(totalMoneyIn)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Total diterima dari piutang
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-red-500">
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2">
                <TrendingDown className="h-4 w-4" />
                Uang Keluar
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-2xl md:text-3xl font-bold text-red-600">
                {formatCurrency(totalMoneyOut)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Total dibayar untuk hutang
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-amber-500">
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2">
                <Wallet className="h-4 w-4" />
                Bunga Masuk
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-2xl md:text-3xl font-bold text-amber-600">
                {formatCurrency(totalInterestIn)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Total bunga dari piutang
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2">
                <Wallet className="h-4 w-4" />
                Saldo Bersih
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className={`text-2xl md:text-3xl font-bold ${netBalance >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                {formatCurrency(netBalance)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {netBalance >= 0 ? 'Surplus' : 'Defisit'}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Transaction Status Summary */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card className="border-l-4 border-l-destructive">
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2">
                <ArrowDown className="h-4 w-4" />
                Total Hutang
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-2xl md:text-3xl font-bold text-destructive">
                {formatCurrency(
                  pendingDebts.reduce((sum, t) => sum + t.amount, 0)
                )}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {pendingDebts.length} transaksi belum lunas
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-primary">
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2">
                <ArrowUp className="h-4 w-4" />
                Total Piutang
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-2xl md:text-3xl font-bold text-primary">
                {formatCurrency(
                  pendingReceivables.reduce((sum, t) => sum + t.amount, 0)
                )}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {pendingReceivables.length} transaksi belum ditagih
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Hutang Lunas</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-2xl md:text-3xl font-bold text-muted-foreground">
                {debts.filter(t => t.status === 'PAID').length}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {formatCurrency(
                  debts.filter(t => t.status === 'PAID').reduce((sum, t) => sum + t.amount, 0)
                )}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Piutang Terkumpul</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-2xl md:text-3xl font-bold text-muted-foreground">
                {receivables.filter(t => t.status === 'PAID').length}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {formatCurrency(
                  receivables.filter(t => t.status === 'PAID').reduce((sum, t) => sum + t.amount, 0)
                )}
              </p>
            </CardContent>
          </Card>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Memuat data...</p>
          </div>
        ) : (
          <Tabs defaultValue="pending" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="pending">
                Belum Lunas ({filteredTransactions.filter(t => t.status === 'PENDING').length})
              </TabsTrigger>
              <TabsTrigger value="completed">
                Sudah Lunas ({filteredTransactions.filter(t => t.status === 'PAID').length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="pending" className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <ArrowDown className="h-5 w-5 text-destructive" />
                  Hutang (Belum Lunas)
                </h2>
                {filteredTransactions.filter(t => t.type === 'DEBT' && t.status === 'PENDING').length === 0 ? (
                  <Card>
                    <CardContent className="py-8 text-center">
                      <p className="text-muted-foreground">
                        {searchQuery ? 'Tidak ada hutang yang cocok dengan pencarian' : 'Belum ada hutang yang dicatat'}
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {filteredTransactions
                      .filter(t => t.type === 'DEBT' && t.status === 'PENDING')
                      .map((transaction) => (
                        <TransactionCard key={transaction.id} transaction={transaction} />
                      ))}
                  </div>
                )}
              </div>

              <div>
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <ArrowUp className="h-5 w-5 text-primary" />
                  Piutang (Belum Ditagih)
                </h2>
                {filteredTransactions.filter(t => t.type === 'RECEIVABLE' && t.status === 'PENDING').length === 0 ? (
                  <Card>
                    <CardContent className="py-8 text-center">
                      <p className="text-muted-foreground">
                        {searchQuery ? 'Tidak ada piutang yang cocok dengan pencarian' : 'Belum ada piutang yang dicatat'}
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {filteredTransactions
                      .filter(t => t.type === 'RECEIVABLE' && t.status === 'PENDING')
                      .map((transaction) => (
                        <TransactionCard key={transaction.id} transaction={transaction} />
                      ))}
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="completed" className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <ArrowDown className="h-5 w-5 text-muted-foreground" />
                  Hutang (Sudah Lunas)
                </h2>
                {filteredTransactions.filter(t => t.type === 'DEBT' && t.status === 'PAID').length === 0 ? (
                  <Card>
                    <CardContent className="py-8 text-center">
                      <p className="text-muted-foreground">Belum ada hutang yang lunas</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {filteredTransactions
                      .filter(t => t.type === 'DEBT' && t.status === 'PAID')
                      .map((transaction) => (
                        <TransactionCard key={transaction.id} transaction={transaction} />
                      ))}
                  </div>
                )}
              </div>

              <div>
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <ArrowUp className="h-5 w-5 text-muted-foreground" />
                  Piutang (Sudah Terkumpul)
                </h2>
                {filteredTransactions.filter(t => t.type === 'RECEIVABLE' && t.status === 'PAID').length === 0 ? (
                  <Card>
                    <CardContent className="py-8 text-center">
                      <p className="text-muted-foreground">Belum ada piutang yang terkumpul</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {filteredTransactions
                      .filter(t => t.type === 'RECEIVABLE' && t.status === 'PAID')
                      .map((transaction) => (
                        <TransactionCard key={transaction.id} transaction={transaction} />
                      ))}
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        )}
      </main>

      {/* Dialog Pembayaran */}
      <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Catat Pembayaran</DialogTitle>
            <DialogDescription>
              Catat pembayaran parsial (bunga atau cicilan)
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handlePaymentSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="paymentType">Jenis Pembayaran</Label>
                <Select
                  value={paymentFormData.type}
                  onValueChange={(value: 'PRINCIPAL' | 'INTEREST') =>
                    setPaymentFormData({ ...paymentFormData, type: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="INTEREST">
                      <div>
                        <div className="font-semibold">Bunga</div>
                        <div className="text-xs text-muted-foreground">Pembayaran bunga saja</div>
                      </div>
                    </SelectItem>
                    <SelectItem value="PRINCIPAL">
                      <div>
                        <div className="font-semibold">Pokok</div>
                        <div className="text-xs text-muted-foreground">Pembayaran pokok hutang</div>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="paymentAmount">Jumlah (Rp) *</Label>
                <Input
                  id="paymentAmount"
                  type="number"
                  step="1000"
                  value={paymentFormData.amount}
                  onChange={(e) =>
                    setPaymentFormData({ ...paymentFormData, amount: e.target.value })
                  }
                  placeholder="Contoh: 200000"
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="paymentDescription">Keterangan (Opsional)</Label>
                <Input
                  id="paymentDescription"
                  value={paymentFormData.description}
                  onChange={(e) =>
                    setPaymentFormData({ ...paymentFormData, description: e.target.value })
                  }
                  placeholder="Contoh: Bunga bulan Januari"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit">Simpan Pembayaran</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* KTP Image Modal */}
      <Dialog open={isKtpModalOpen} onOpenChange={setIsKtpModalOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Foto KTP</DialogTitle>
          </DialogHeader>
          <div className="relative">
            <img
              src={selectedKtpImage || ''}
              alt="KTP Full Size"
              className="w-full rounded-lg"
            />
          </div>
        </DialogContent>
      </Dialog>

      <footer className="border-t bg-background/95 backdrop-blur mt-auto">
        <div className="container mx-auto px-4 py-4 text-center text-sm text-muted-foreground">
          <p>Aplikasi Pencatatan Hutang Piutang © 2025</p>
          <p className="text-xs mt-1">Data tersimpan di browser Anda | Versi {APP_VERSION}</p>
        </div>
      </footer>
    </div>
  )
}
