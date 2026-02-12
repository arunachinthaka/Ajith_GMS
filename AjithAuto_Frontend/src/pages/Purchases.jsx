import React, { useState, useEffect } from 'react';
import { purchaseApi } from '@/api/purchaseApi';
import { supplierApi } from '@/api/supplierApi';
import Sidebar from "@/components/Sidebar";
import { cn } from "@/lib/utils";
import { 
    Search, Plus, FileText, Calendar, User, DollarSign, 
    X, Save, CreditCard, CheckCircle2, Clock, 
    AlertCircle, Edit3, Trash2, Filter 
} from "lucide-react";
import { ThemeToggle } from '../components/ThemeToggle';

export const Purchases = () => {
    // --- States ---
    const [bills, setBills] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [filter, setFilter] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [loading, setLoading] = useState(false);
    
    // Modals
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    
    // Data selection
    const [selectedBill, setSelectedBill] = useState(null);
    const [paymentAmount, setPaymentAmount] = useState("");
    const userRole = localStorage.getItem('role'); // Get role for Admin checks

    const initialForm = {
        billNumber: '',
        purchaseDate: new Date().toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        supplier: { id: '' },
        totalAmount: '',
        paidAmount: '0'
    };
    const [formData, setFormData] = useState(initialForm);

    // --- Effects ---
    useEffect(() => {
        fetchBills();
        fetchSuppliers();
    }, [filter]);

    // --- Actions ---
    const fetchBills = async () => {
        setLoading(true);
        try {
            let res;
            if (filter === "unpaid") res = await purchaseApi.getUnpaid();
            else if (filter === "closed") res = await purchaseApi.getClosed();
            else if (filter === "overdue") res = await purchaseApi.getOverdue();
            else res = await purchaseApi.getAll();
            setBills(res.data);
        } catch (err) { console.error("Fetch Error:", err); }
        finally { setLoading(false); }
    };

    const fetchSuppliers = async () => {
        try {
            const res = await supplierApi.getAll();
            setSuppliers(res.data);
        } catch (err) { console.error(err); }
    };

    const openEditModal = (bill) => {
        setFormData({
            ...bill,
            purchaseDate: bill.purchaseDate.split('T')[0],
            dueDate: bill.dueDate,
            supplier: { id: bill.supplier?.id }
        });
        setIsEditing(true);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setIsEditing(false);
        setFormData(initialForm);
    };

    const handleSubmit = async (e) => {
    e.preventDefault();
    try {
        // 1. Structure the supplier object correctly for JPA
        // 2. Format dates safely
        // 3. Ensure ID is only present when editing
        const payload = {
            billNumber: formData.billNumber,
            // Only add T00:00:00 if your backend uses LocalDateTime
            purchaseDate: formData.purchaseDate.includes('T') 
                ? formData.purchaseDate 
                : `${formData.purchaseDate}T00:00:00`, 
            dueDate: formData.dueDate, // Keep as YYYY-MM-DD for LocalDate
            supplier: { id: parseInt(formData.supplier.id) },
            totalAmount: parseFloat(formData.totalAmount),
            paidAmount: parseFloat(formData.paidAmount || 0),
        };

        if (isEditing) {
            // Include the ID only for updates
            await purchaseApi.update(formData.id, { ...payload, id: formData.id });
        } else {
            await purchaseApi.create(payload);
        }
        
        closeModal();
        fetchBills();
    } catch (err) {
        console.error("Save Error Details:", err.response?.data || err.message);
        alert(`Failed to save: ${err.response?.data?.message || "Check console for details"}`);
    }
};

    const handleQuickPay = async () => {
        if (!paymentAmount || parseFloat(paymentAmount) <= 0) return;
        try {
            await purchaseApi.addPayment(selectedBill.id, paymentAmount);
            setIsPaymentModalOpen(false);
            setPaymentAmount("");
            fetchBills();
        } catch (err) { alert("Payment failed"); }
    };

    // Filtered search results
    const filteredBills = bills.filter(b => 
        b.billNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.supplier?.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="flex min-h-screen bg-background text-foreground">
            <Sidebar />

            <main className="flex-1 p-8 ml-64 overflow-y-auto">
                <div className="max-w-7xl mx-auto">
                    {/* Header */}
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h1 className="text-3xl font-black tracking-tighter uppercase text-primary">Purchase Ledger</h1>
                            <p className="text-xs font-bold text-muted-foreground tracking-widest uppercase">Manage Accounts & Due Payments</p>
                        </div>
                        <ThemeToggle />
                    </div>

                    {/* Controls Bar */}
                    <div className="flex flex-wrap gap-4 mb-6 items-center bg-card p-3 rounded-2xl border border-border shadow-sm">
                        <div className="flex bg-background rounded-xl p-1 border border-border">
                            {["all", "unpaid", "overdue", "closed"].map((f) => (
                                <button
                                    key={f}
                                    onClick={() => setFilter(f)}
                                    className={cn(
                                        "px-5 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all tracking-widest",
                                        filter === f ? "bg-primary text-primary-foreground shadow-md" : "hover:bg-muted text-muted-foreground"
                                    )}
                                >
                                    {f}
                                </button>
                            ))}
                        </div>

                        <div className="relative flex-1 max-w-md">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={14} />
                            <input
                                type="text"
                                placeholder="Search bill or supplier..."
                                className="w-full pl-9 pr-4 py-2 bg-background border border-border rounded-xl text-sm outline-none focus:ring-1 focus:ring-primary"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>

                        <button onClick={() => setIsModalOpen(true)} className="ml-auto flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-xl text-sm font-bold hover:opacity-90 transition-all">
                            <Plus size={18} /> New Invoice
                        </button>
                    </div>

                    {/* Table Container */}
                    <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-2xl">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-muted/50 border-b border-border">
                                <tr className="text-[10px] uppercase tracking-[0.2em] font-black text-muted-foreground">
                                    <th className="p-4">Bill Info</th>
                                    <th className="p-4">Supplier</th>
                                    <th className="p-4">Amount (LKR)</th>
                                    <th className="p-4">Status</th>
                                    <th className="p-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {loading ? (
                                    <tr><td colSpan="5" className="p-20 text-center animate-pulse font-bold text-muted-foreground">Loading Ledger...</td></tr>
                                ) : filteredBills.map((bill) => (
                                    <tr key={bill.id} className={cn("group hover:bg-primary/[0.02] transition-colors", bill.isOverdue && "bg-red-500/[0.01]")}>
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className={cn(
                                                    "w-9 h-9 rounded-lg flex items-center justify-center border",
                                                    bill.isOverdue ? "bg-red-500/10 border-red-500/20 text-red-500" : "bg-muted border-border text-muted-foreground"
                                                )}>
                                                    <FileText size={18} />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-sm tracking-tight">{bill.billNumber}</p>
                                                    <p className={cn("text-[10px] font-bold flex items-center gap-1 uppercase", bill.isOverdue ? "text-red-500" : "text-muted-foreground")}>
                                                        {bill.isOverdue ? <AlertCircle size={10} /> : <Calendar size={10} />}
                                                        Due: {bill.dueDate}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2">
                                                <User size={12} className="text-primary/60" />
                                                <span className="text-sm font-semibold">{bill.supplier?.name}</span>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="space-y-0.5">
                                                <p className="text-xs font-mono font-bold text-foreground">Total: {bill.totalAmount.toLocaleString()}</p>
                                                <p className={cn("text-[10px] font-mono font-bold", bill.balanceAmount > 0 ? "text-red-500" : "text-green-500")}>
                                                    Bal: {bill.balanceAmount.toLocaleString()}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex flex-col gap-1">
                                                <span className={cn(
                                                    "text-[9px] px-2 py-0.5 rounded font-black uppercase tracking-tighter w-fit border",
                                                    bill.paymentStatus === 'PAID' ? "bg-green-500/10 text-green-500 border-green-500/20" :
                                                    bill.paymentStatus === 'PARTIAL' ? "bg-amber-500/10 text-amber-500 border-amber-500/20" :
                                                    "bg-red-500/10 text-red-500 border-red-500/20"
                                                )}>
                                                    {bill.paymentStatus}
                                                </span>
                                                {bill.isOverdue && <span className="text-[8px] font-bold text-red-600 animate-pulse tracking-widest">OVERDUE</span>}
                                            </div>
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                {userRole === 'admin' && (
                                                    <button onClick={() => openEditModal(bill)} className="p-2 hover:bg-amber-500/10 text-amber-500 rounded-lg" title="Admin Edit"><Edit3 size={16}/></button>
                                                )}
                                                {bill.balanceAmount > 0 && (
                                                    <button onClick={() => { setSelectedBill(bill); setIsPaymentModalOpen(true); }} className="p-2 hover:bg-primary/10 text-primary rounded-lg" title="Pay Now"><CreditCard size={16}/></button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>

            {/* MODAL: CREATE / EDIT */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/80 backdrop-blur-md">
                    <div className="bg-card w-full max-w-lg rounded-3xl border border-border shadow-2xl overflow-hidden">
                        <div className={cn("p-6 flex justify-between items-center border-b border-border", isEditing ? "bg-amber-500/5" : "bg-primary/5")}>
                            <div>
                                <h2 className="text-xl font-black tracking-tight uppercase italic">{isEditing ? "Correction Mode" : "New Purchase Bill"}</h2>
                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Entry ID: {formData.id || 'Pending'}</p>
                            </div>
                            <button onClick={closeModal} className="p-2 hover:bg-red-500/10 rounded-full transition-colors"><X size={20}/></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-8 space-y-5">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2">
                                    <label className="text-[10px] font-black uppercase text-muted-foreground ml-1 mb-1 block">Supplier Entity</label>
                                    <select required className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-sm"
                                        value={formData.supplier.id} onChange={(e) => setFormData({...formData, supplier: { id: e.target.value }})}>
                                        <option value="">Choose Supplier...</option>
                                        {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[10px] font-black uppercase text-muted-foreground ml-1 block">Bill No.</label>
                                    <input required className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-sm"
                                        value={formData.billNumber} onChange={(e) => setFormData({...formData, billNumber: e.target.value})}/>
                                </div>
                                <div>
                                    <label className="text-[10px] font-black uppercase text-muted-foreground ml-1 block">Date of Purchase</label>
                                    <input type="date" required className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-sm"
                                        value={formData.purchaseDate} onChange={(e) => setFormData({...formData, purchaseDate: e.target.value})}/>
                                </div>
                                <div>
                                    <label className="text-[10px] font-black uppercase text-muted-foreground ml-1 block">Deadline (Due Date)</label>
                                    <input type="date" required className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-sm focus:border-red-500"
                                        value={formData.dueDate} onChange={(e) => setFormData({...formData, dueDate: e.target.value})}/>
                                </div>
                                <div>
                                    <label className="text-[10px] font-black uppercase text-muted-foreground ml-1 block">Invoice Total</label>
                                    <input type="number" required className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-sm font-mono"
                                        value={formData.totalAmount} onChange={(e) => setFormData({...formData, totalAmount: e.target.value})}/>
                                </div>
                                <div className="col-span-2 p-4 bg-muted/30 rounded-2xl border border-dashed border-border">
                                    <label className="text-[10px] font-black uppercase text-primary ml-1 block mb-2">Total Paid So Far (Correction)</label>
                                    <div className="relative">
                                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={14}/>
                                        <input type="number" className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-xl text-sm font-mono"
                                            value={formData.paidAmount} onChange={(e) => setFormData({...formData, paidAmount: e.target.value})}/>
                                    </div>
                                    <p className="text-[9px] text-muted-foreground mt-2 italic">* Use this field only to fix manual entry errors.</p>
                                </div>
                            </div>
                            <button type="submit" className={cn(
                                "w-full py-4 text-xs font-black uppercase tracking-widest rounded-xl transition-all shadow-lg",
                                isEditing ? "bg-amber-500 hover:bg-amber-600 text-white" : "bg-primary hover:bg-primary/90 text-primary-foreground"
                            )}>
                                {isEditing ? "Apply Admin Corrections" : "Commit to Ledger"}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: QUICK PAYMENT */}
            {isPaymentModalOpen && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-background/80 backdrop-blur-md">
                    <div className="bg-card w-full max-w-sm rounded-3xl border border-border shadow-2xl">
                        <div className="p-6 border-b border-border text-center">
                            <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Updating Payment for</p>
                            <h2 className="text-lg font-bold">{selectedBill?.billNumber}</h2>
                        </div>
                        <div className="p-8 space-y-6">
                            <div className="bg-muted/50 p-4 rounded-2xl border border-border text-center">
                                <p className="text-[10px] font-black uppercase text-muted-foreground mb-1">Outstanding Balance</p>
                                <p className="text-2xl font-mono font-black text-red-500">LKR {selectedBill?.balanceAmount.toLocaleString()}</p>
                            </div>
                            <div>
                                <label className="text-[10px] font-black uppercase text-muted-foreground block mb-2 text-center">Installment Amount</label>
                                <input type="number" autoFocus className="w-full px-4 py-4 bg-background border border-border rounded-2xl text-center text-xl font-mono outline-none focus:ring-1 focus:ring-primary"
                                    value={paymentAmount} onChange={(e) => setPaymentAmount(e.target.value)} placeholder="0.00"/>
                            </div>
                            <button onClick={handleQuickPay} className="w-full bg-primary text-primary-foreground py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl hover:scale-[1.02] transition-transform">
                                Confirm Installment
                            </button>
                            <button onClick={() => setIsPaymentModalOpen(false)} className="w-full text-[10px] font-bold text-muted-foreground uppercase hover:underline">Cancel</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};