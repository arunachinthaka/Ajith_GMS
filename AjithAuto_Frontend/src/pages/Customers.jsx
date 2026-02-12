import React, { useState, useEffect } from 'react';
import { customerApi } from '@/api/customerApi';
import Sidebar from "@/components/Sidebar";
import { cn } from "@/lib/utils";
import { Search, Plus, User, Phone, Mail, Edit2, ShieldAlert, StickyNote, X, Save } from "lucide-react";
import { ThemeToggle } from '../components/ThemeToggle';

export const Customers = () => {
    const [customers, setCustomers] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [statusFilter, setStatusFilter] = useState("all"); // "all", "active", "inactive"

    // Modal States
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCustomer, setEditingCustomer] = useState(null);
    // Update your formData state at the top
    const [formData, setFormData] = useState({
        name: '',
        primaryPhone: '',
        secondaryPhone: '', // Added
        email: '',
        address: '',        // Added
        note: '',
        customerType: 'INDIVIDUAL',
        isActive: true      // Added
    });

    const userRole = localStorage.getItem("role");
    const isAdmin = userRole === "admin";

    useEffect(() => { fetchCustomers(); }, []);

    const fetchCustomers = async () => {
        setLoading(true);
        try {
            const res = await customerApi.getAll();
            setCustomers(res.data);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    // Update handleOpenModal to reset properly
    const handleOpenModal = (customer = null) => {
        if (customer) {
            setEditingCustomer(customer);
            setFormData({
                ...customer,
                secondaryPhone: customer.secondaryPhone || '',
                address: customer.address || '',
                isActive: customer.isActive ?? true // Ensure boolean preservation
            });
        } else {
            setEditingCustomer(null);
            setFormData({
                name: '',
                primaryPhone: '',
                secondaryPhone: '',
                email: '',
                address: '',
                note: '',
                customerType: 'INDIVIDUAL',
                isActive: true
            });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log("Submitting Data:", formData);
        try {
            if (editingCustomer) {
                await customerApi.update(editingCustomer.id, formData);
            } else {
                await customerApi.create(formData);
            }
            setIsModalOpen(false);
            fetchCustomers();
        } catch (err) {
            alert(err.response?.data?.message || "Error saving customer");
        }
    };

    const handleSearch = async (query) => {
        if (query.length > 2) {
            setLoading(true);
            try {
                const res = await customerApi.search(query);
                setCustomers(res.data);
            } catch (err) {
                console.error("Search failed", err);
            } finally {
                setLoading(false);
            }
        } else if (query.length === 0) {
            fetchCustomers(); // Reset to full list when search is cleared
        }
    };

    return (
        <div className="flex min-h-screen bg-background text-foreground transition-all duration-300">
            <Sidebar />

            <main className="flex-1 p-8 ml-64 overflow-y-auto">
                {/* Header & Search Section */}
                <div className="max-w-7xl mx-auto">
                    <div className="flex justify-between items-center mb-10">
                        <div className="flex justify-between items-center mb-8">
                            <div>
                                <h1 className="text-3xl font-black tracking-tighter uppercase text-primary">Customers Section</h1>
                                <p className="text-xs font-bold text-muted-foreground tracking-widest uppercase">Manage Customers</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            {isAdmin && <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold border border-primary/20 flex items-center gap-1"><ShieldAlert size={14} /> ADMIN</span>}
                            <ThemeToggle />
                        </div>
                    </div>

                    <div className="flex gap-4 mb-8 items-center bg-card p-4 rounded-2xl border border-border animate-fade-in-delay-1">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />

                            <input
                                type="text"
                                placeholder="Search by name or phone..."
                                className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all"
                                value={search}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setSearch(val);
                                    handleSearch(val); // Call the search function
                                }}
                            />
                        </div>

                        <button onClick={() => handleOpenModal()} className="cosmic-button flex items-center gap-2 h-[45px]">
                            <Plus size={20} /> New Customer
                        </button>
                    </div>

                    {/* NEW STATUS FILTER DROPDOWN */}
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="flex bg-background border border-border px-4 py-2 mb-2 rounded-xl outline-none focus:ring-2 focus:ring-primary text-sm font-medium h-[45px] cursor-pointer min-w-[140px]"
                    >
                        <option value="all">All Status</option>
                        <option value="active">Active Only</option>
                        <option value="inactive">Inactive Only</option>
                    </select>

                    {/* Table */}
                    <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-xl animate-fade-in-delay-2">
                        <table className="w-full text-left">
                            <thead className="bg-muted/30 border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
                                <tr>
                                    <th className="p-5">Customer</th>
                                    <th className="p-5">Contact</th>
                                    <th className="p-5">Note</th>
                                    <th className="p-5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {customers
                                    .filter((c) => {
                                        if (statusFilter === "active") return c.isActive === true;
                                        if (statusFilter === "inactive") return c.isActive === false;
                                        return true; // "all"
                                    })
                                    .map((c) => (
                                        <tr key={c.id} className={cn(
                                            "hover:bg-primary/5 transition-all group",
                                            !c.isActive && "opacity-60 grayscale-[0.5]"
                                        )}>
                                            <td className="p-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center font-bold">
                                                        {c.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <p className="font-bold text-sm">{c.name}</p>

                                                            {/* Unified Status Badge */}
                                                            <span className={cn(
                                                                "text-[9px] px-1.5 py-0.5 rounded-md font-bold border transition-colors",
                                                                c.isActive
                                                                    ? "bg-green-500/10 text-green-500 border-green-500/20"
                                                                    : "bg-red-500/10 text-red-500 border-red-500/20"
                                                            )}>
                                                                {c.isActive ? "ACTIVE" : "INACTIVE"}
                                                            </span>
                                                        </div>
                                                        <p className="text-[10px] text-muted-foreground uppercase">{c.customerType}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-5 text-sm">
                                                <div className="flex flex-col gap-1">
                                                    <span className="flex items-center gap-2 font-medium"><Phone size={14} className="text-primary" /> {c.primaryPhone}</span>
                                                    <span className="flex items-center gap-2 text-muted-foreground"><Mail size={14} /> {c.email || '—'}</span>
                                                </div>
                                            </td>
                                            <td className="p-5">
                                                <div className="flex items-center gap-2 max-w-[200px]">
                                                    {/* <StickyNote size={14} className="text-amber-500 shrink-0" /> */}
                                                    <span className="text-xs italic truncate text-muted-foreground">{c.note || "No notes..."}</span>
                                                </div>
                                            </td>
                                            <td className="p-5 text-right">
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        onClick={() => handleOpenModal(c)}
                                                        className={cn(
                                                            "p-2 rounded-lg transition-all",
                                                            isAdmin ? "hover:bg-primary hover:text-white text-primary" : "hover:bg-amber-500/10 text-amber-500"
                                                        )}
                                                    >
                                                        {isAdmin ? <Edit2 size={16} /> : <StickyNote size={16} />}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>

            {/* MODAL OVERLAY */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="bg-card w-full max-w-2xl rounded-3xl border border-border shadow-2xl overflow-hidden animate-in zoom-in-95">
                        <div className="p-6 border-b border-border flex justify-between items-center bg-muted/20">
                            <h2 className="text-xl font-bold">
                                {editingCustomer ? (isAdmin ? 'Edit Customer Profile' : 'Update Note') : 'New Customer Registration'}
                            </h2>
                            <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-red-500/10 hover:text-red-500 rounded-full"><X /></button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-8 space-y-6">
                            {/* 1. Customer Type Selection (Hidden/Disabled on Update) */}
                            <div className="bg-muted/30 p-4 rounded-2xl border border-border">
                                <label className="text-xs font-bold uppercase text-muted-foreground block mb-3">Customer Category</label>
                                <div className="flex gap-4">
                                    {['INDIVIDUAL', 'CORPORATE'].map((type) => (
                                        <button
                                            key={type}
                                            type="button"
                                            disabled={editingCustomer !== null} // Type cannot be changed on update
                                            onClick={() => setFormData({ ...formData, customerType: type })}
                                            className={cn(
                                                "flex-1 py-2 rounded-xl border-2 transition-all font-bold text-sm",
                                                formData.customerType === type
                                                    ? "border-primary bg-primary/10 text-primary"
                                                    : "border-transparent bg-background text-muted-foreground opacity-50"
                                            )}
                                        >
                                            {type}
                                        </button>
                                    ))}
                                </div>
                                {editingCustomer && <p className="text-[10px] text-amber-500 mt-2 italic">* Category cannot be changed after registration</p>}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Basic Info */}
                                <div className="col-span-2 md:col-span-1">
                                    <label className="text-xs font-bold uppercase text-muted-foreground ml-1">Full Name</label>
                                    <input required disabled={!isAdmin && editingCustomer} className="w-full px-4 py-2.5 bg-background border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none"
                                        value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                                </div>

                                <div className="col-span-2 md:col-span-1">
                                    <label className="text-xs font-bold uppercase text-muted-foreground ml-1">Primary Phone</label>
                                    <input required disabled={!isAdmin && editingCustomer} className="w-full px-4 py-2.5 bg-background border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none"
                                        value={formData.primaryPhone} onChange={(e) => setFormData({ ...formData, primaryPhone: e.target.value })} />
                                </div>

                                <div>
                                    <label className="text-xs font-bold uppercase text-muted-foreground ml-1">Secondary Phone (Optional)</label>
                                    <input disabled={!isAdmin && editingCustomer} className="w-full px-4 py-2.5 bg-background border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none"
                                        value={formData.secondaryPhone || ''} onChange={(e) => setFormData({ ...formData, secondaryPhone: e.target.value })} />
                                </div>

                                <div>
                                    <label className="text-xs font-bold uppercase text-muted-foreground ml-1">Email</label>
                                    <input type="email" disabled={!isAdmin && editingCustomer} className="w-full px-4 py-2.5 bg-background border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none"
                                        value={formData.email || ''} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                                </div>
                                {/* Admin Only: Status Toggle */}
                                {isAdmin && editingCustomer && (
                                    <div className="col-span-2 p-4 rounded-2xl border border-border bg-muted/20 flex items-center justify-between animate-in fade-in">
                                        <div>
                                            <p className="text-sm font-bold">Account Status</p>
                                            <p className="text-[10px] text-muted-foreground uppercase">
                                                {formData.isActive ? "Customer is active and visible" : "Customer is deactivated (Hidden)"}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setFormData({ ...formData, isActive: !formData.isActive })}
                                            className={cn(
                                                "px-4 py-2 rounded-xl font-bold text-xs transition-all border-2",
                                                formData.isActive
                                                    ? "bg-green-500/10 border-green-500 text-green-500"
                                                    : "bg-red-500/10 border-red-500 text-red-500"
                                            )}
                                        >
                                            {formData.isActive ? "ACTIVE" : "INACTIVE"}
                                        </button>
                                    </div>
                                )}
                                {/* Conditional Corporate Fields */}
                                {formData.customerType === 'CORPORATE' && (
                                    <div className="col-span-2 grid grid-cols-2 gap-4 p-4 bg-primary/5 rounded-2xl border border-primary/10 animate-in slide-in-from-top-2">
                                        <div>
                                            <label className="text-xs font-bold uppercase text-primary ml-1">VAT Number</label>
                                            <input disabled={!isAdmin && editingCustomer} className="w-full px-4 py-2.5 bg-background border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none"
                                                value={formData.vatNumber || ''} onChange={(e) => setFormData({ ...formData, vatNumber: e.target.value })} />
                                        </div>
                                        <div>
                                            <label className="text-xs font-bold uppercase text-primary ml-1">Fleet Manager</label>
                                            <input disabled={!isAdmin && editingCustomer} className="w-full px-4 py-2.5 bg-background border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none"
                                                value={formData.fleetManagerName || ''} onChange={(e) => setFormData({ ...formData, fleetManagerName: e.target.value })} />
                                        </div>
                                    </div>
                                )}

                                <div className="col-span-2">
                                    <label className="text-xs font-bold uppercase text-muted-foreground ml-1">Address</label>
                                    <input disabled={!isAdmin && editingCustomer} className="w-full px-4 py-2.5 bg-background border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none"
                                        value={formData.address || ''} onChange={(e) => setFormData({ ...formData, address: e.target.value })} />
                                </div>

                                <div className="col-span-2">
                                    <label className="text-xs font-bold uppercase text-amber-500 ml-1 flex items-center gap-1"><StickyNote size={14} /> Internal Notes</label>
                                    <textarea rows="2" className="w-full px-4 py-2.5 bg-background border border-border rounded-xl focus:ring-2 focus:ring-amber-500 outline-none"
                                        value={formData.note || ''} onChange={(e) => setFormData({ ...formData, note: e.target.value })} />
                                </div>
                            </div>

                            <button type="submit" className="w-full cosmic-button py-4 flex justify-center items-center gap-2 text-lg">
                                <Save size={20} /> {editingCustomer ? 'Update Records' : 'Complete Registration'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};