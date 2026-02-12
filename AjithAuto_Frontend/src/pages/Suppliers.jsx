import React, { useState, useEffect } from 'react';
import { supplierApi } from '@/api/supplierApi';
import Sidebar from "@/components/Sidebar";
import { cn } from "@/lib/utils";
import { Search, Plus, Truck, Phone, MapPin, Edit2, Trash2, X, Save, Wallet } from "lucide-react";
import { ThemeToggle } from '../components/ThemeToggle';

export const Suppliers = () => {
    const [suppliers, setSuppliers] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);

    // Modal States
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSupplier, setEditingSupplier] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        contactNumber: '',
        address: ''
    });

    useEffect(() => { fetchSuppliers(); }, []);

    const fetchSuppliers = async () => {
        setLoading(true);
        try {
            const res = await supplierApi.getAll();
            setSuppliers(res.data);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const handleOpenModal = (supplier = null) => {
        if (supplier) {
            setEditingSupplier(supplier);
            setFormData({ ...supplier });
        } else {
            setEditingSupplier(null);
            setFormData({ name: '', contactNumber: '', address: '' });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Your backend uses registerVehicle logic style, 
            // but for Supplier, saveSupplier handles both via JpaRepository.save()
            await supplierApi.create(formData);
            setIsModalOpen(false);
            fetchSuppliers();
        } catch (err) {
            alert(err.response?.data?.message || "Error saving supplier");
        }
    };

    const handleSearch = async (query) => {
        if (query.length > 1) {
            try {
                const res = await supplierApi.search(query);
                setSuppliers(res.data);
            } catch (err) { console.error(err); }
        } else if (query.length === 0) {
            fetchSuppliers();
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this supplier?")) {
            try {
                await supplierApi.delete(id);
                fetchSuppliers();
            } catch (err) { alert("Cannot delete supplier with existing bills."); }
        }
    };

    return (
        <div className="flex min-h-screen bg-background text-foreground transition-all duration-300">
            <Sidebar />

            <main className="flex-1 p-8 ml-64 overflow-y-auto">
                <div className="max-w-7xl mx-auto">
                    {/* Header */}
                    <div className="flex justify-between items-center mb-10">
                        <div className="flex justify-between items-center mb-8">
                            <div>
                                <h1 className="text-3xl font-black tracking-tighter uppercase text-primary">Suppliers Section</h1>
                                <p className="text-xs font-bold text-muted-foreground tracking-widest uppercase">Manage Suppliers</p>
                            </div>
                        </div>
                        <ThemeToggle />
                    </div>

                    {/* Search & Action Bar */}
                    <div className="flex gap-4 mb-8 items-center bg-card p-4 rounded-2xl border border-border animate-fade-in-delay-1">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                            <input
                                type="text"
                                placeholder="Search suppliers by name..."
                                className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all"
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    handleSearch(e.target.value);
                                }}
                            />
                        </div>
                        <button onClick={() => handleOpenModal()} className="cosmic-button flex items-center gap-2 h-[45px]">
                            <Plus size={20} /> Add Supplier
                        </button>
                    </div>

                    {/* Table */}
                    <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-xl animate-fade-in-delay-2">
                        <table className="w-full text-left">
                            <thead className="bg-muted/30 border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
                                <tr>
                                    <th className="p-5">Supplier Details</th>
                                    <th className="p-5">Address</th>
                                    <th className="p-5">Outstanding Debt</th>
                                    <th className="p-5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {suppliers.map((s) => (
                                    <tr key={s.id} className="hover:bg-primary/5 transition-all group">
                                        <td className="p-5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center font-bold">
                                                    <Truck size={20} />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-sm">{s.name}</p>
                                                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                                                        <Phone size={12} /> {s.contactNumber}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-5">
                                            <div className="flex items-start gap-2 max-w-[250px]">
                                                <MapPin size={14} className="text-muted-foreground mt-0.5 shrink-0" />
                                                <span className="text-xs text-muted-foreground">{s.address || "No address provided"}</span>
                                            </div>
                                        </td>
                                        <td className="p-5">
                                            <div className="flex items-center gap-2">
                                                <Wallet size={16} className={cn(s.totalDebt > 0 ? "text-red-500" : "text-green-500")} />
                                                <span className={cn("font-mono font-bold", s.totalDebt > 0 ? "text-red-500" : "text-green-500")}>
                                                    LKR {s.totalDebt?.toLocaleString() || "0.00"}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="p-5 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button onClick={() => handleOpenModal(s)} className="p-2 hover:bg-primary/10 text-primary rounded-lg transition-all">
                                                    <Edit2 size={16} />
                                                </button>
                                                <button onClick={() => handleDelete(s.id)} className="p-2 hover:bg-red-500/10 text-red-500 rounded-lg transition-all">
                                                    <Trash2 size={16} />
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

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="bg-card w-full max-w-lg rounded-3xl border border-border shadow-2xl overflow-hidden animate-in zoom-in-95">
                        <div className="p-6 border-b border-border flex justify-between items-center bg-muted/20">
                            <h2 className="text-xl font-bold flex items-center gap-2">
                                <Truck className="text-primary" />
                                {editingSupplier ? 'Edit Supplier' : 'New Supplier'}
                            </h2>
                            <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-red-500/10 hover:text-red-500 rounded-full"><X /></button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-8 space-y-6">
                            <div className="space-y-4">
                                <div>
                                    <label className="text-xs font-bold uppercase text-muted-foreground ml-1">Company/Supplier Name</label>
                                    <input required className="w-full px-4 py-2.5 bg-background border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none"
                                        value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                                </div>

                                <div>
                                    <label className="text-xs font-bold uppercase text-muted-foreground ml-1">Contact Number</label>
                                    <input required className="w-full px-4 py-2.5 bg-background border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none"
                                        value={formData.contactNumber} onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })} />
                                </div>

                                <div>
                                    <label className="text-xs font-bold uppercase text-muted-foreground ml-1">Business Address</label>
                                    <textarea rows="3" className="w-full px-4 py-2.5 bg-background border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none"
                                        value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} />
                                </div>
                            </div>

                            <button type="submit" className="w-full cosmic-button py-4 flex justify-center items-center gap-2 text-lg">
                                <Save size={20} /> {editingSupplier ? 'Update Supplier' : 'Add Supplier'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};