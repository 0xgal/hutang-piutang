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
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { ArrowUp, ArrowDown, Plus, MoreVertical, Check, Trash2, Calendar, FileText, Phone, Image as ImageIcon, X, ZoomIn } from 'lucide-react'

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
  createdAt: string
  updatedAt: string
}

const STORAGE_KEY = 'hutang-piutang-transactions'
const APP_VERSION = '2.0.0' // Versi localStorage

export default function Home() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [ktpPreview, setKtpPreview] = useState<string | null>(null)
  const [selectedKtpImage, setSelectedKtpImage] = useState<string | null>(null)
  const [isKtpModalOpen, setIsKtpModalOpen] = useState(false)
  const [formData, setFormData] = useState({
    type: 'DEBT' as 'DEBT' | 'RECEIVABLE',
    personName: '',
    phoneNumber: '',
    ktpImageUrl: '',
    amount: '',
    description: '',
    dueDate: ''
  })

  // Debug: Log versi app
  console.log('🚀 App loaded - Version:', APP_VERSION)
  console.log('📦 Using localStorage for data persistence')

  // Load data from localStorage saat mount
  useEffect(() => {
    loadTransactions()
  }, [])

  // Save data ke localStorage setiap kali transactions berubah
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
        console.log('📊 Loaded transactions:', data.length, 'items')
        setTransactions(data)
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

    console.log('💾 Submit form:', formData)

    // Validasi
    if (!formData.type || !formData.personName || !formData.amount) {
      alert('❌ Mohon isi semua field yang wajib ditandai dengan *')
      console.log('⚠️ Validation failed')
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
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    console.log('✅ Creating transaction:', newTransaction)

    setTransactions([newTransaction, ...transactions])

    // Reset form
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

  const handleToggleStatus = (id: string) => {
    setTransactions(
      transactions.map(t =>
        t.id === id
          ? { ...t, status: 'PAID' as 'PENDING' | 'PAID', updatedAt: new Date().toISOString() }
          : t
      )
    )
  }

  const handleDelete = (id: string) => {
    if (confirm('Yakin ingin menghapus transaksi ini?')) {
      setTransactions(transactions.filter(t => t.id !== id))
    }
  }

  const debts = transactions.filter(t => t.type === 'DEBT')
  const receivables = transactions.filter(t => t.type === 'RECEIVABLE')
  const pendingDebts = debts.filter(t => t.status === 'PENDING')
  const pendingReceivables = receivables.filter(t => t.status === 'PENDING')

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

  const TransactionCard = ({ transaction }: { transaction: Transaction }) => (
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
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <h3 className="font-semibold truncate">{transaction.personName}</h3>
                <Badge variant={transaction.status === 'PAID' ? 'default' : 'secondary'}>
                  {transaction.status === 'PAID' ? 'Lunas' : 'Belum Lunas'}
                </Badge>
              </div>
              <p className="text-2xl font-bold text-foreground mb-2">
                {formatCurrency(transaction.amount)}
              </p>
              {transaction.phoneNumber && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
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
            <div className="flex flex-col gap-2">
              {transaction.status === 'PENDING' && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleToggleStatus(transaction.id)}
                  className="h-8"
                >
                  <Check className="h-4 w-4 mr-1" />
                  <span className="hidden sm:inline">Lunas</span>
                </Button>
              )}
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleDelete(transaction.id)}
                className="h-8 text-destructive hover:text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-background to-secondary/20">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 md:py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">Catatan Hutang Piutang</h1>
              <p className="text-sm md:text-base text-muted-foreground mt-1">
                Kelola hutang dan piutang Anda dengan mudah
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
                      <p className="text-xs text-muted-foreground">
                        Masukkan nomor tanpa kode negara (mis: 81234567890)
                      </p>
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
                              <span className="text-xs text-muted-foreground">
                                JPG, PNG (Max 5MB)
                              </span>
                            </label>
                          </div>
                        )}
                      </div>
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
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-6 md:py-8">
        {/* Summary Cards */}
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

        {/* Transaction Lists */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Memuat data...</p>
          </div>
        ) : (
          <Tabs defaultValue="pending" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="pending">Belum Lunas</TabsTrigger>
              <TabsTrigger value="completed">Sudah Lunas</TabsTrigger>
            </TabsList>

            <TabsContent value="pending" className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <ArrowDown className="h-5 w-5 text-destructive" />
                  Hutang (Belum Lunas)
                </h2>
                {pendingDebts.length === 0 ? (
                  <Card>
                    <CardContent className="py-8 text-center">
                      <p className="text-muted-foreground">Belum ada hutang yang dicatat</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {pendingDebts.map((transaction) => (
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
                {pendingReceivables.length === 0 ? (
                  <Card>
                    <CardContent className="py-8 text-center">
                      <p className="text-muted-foreground">Belum ada piutang yang dicatat</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {pendingReceivables.map((transaction) => (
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
                {debts.filter(t => t.status === 'PAID').length === 0 ? (
                  <Card>
                    <CardContent className="py-8 text-center">
                      <p className="text-muted-foreground">Belum ada hutang yang lunas</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {debts
                      .filter(t => t.status === 'PAID')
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
                {receivables.filter(t => t.status === 'PAID').length === 0 ? (
                  <Card>
                    <CardContent className="py-8 text-center">
                      <p className="text-muted-foreground">Belum ada piutang yang terkumpul</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {receivables
                      .filter(t => t.status === 'PAID')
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
