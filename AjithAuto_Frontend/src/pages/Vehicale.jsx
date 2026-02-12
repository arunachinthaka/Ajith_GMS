import React, { useState, useEffect, useRef } from 'react';
import { vehicleApi } from '@/api/vehicleApi';
import { customerApi } from '@/api/customerApi';
import Sidebar from "@/components/Sidebar";
import { cn } from "@/lib/utils";
import { Search, Plus, Car, Save, X, ChevronDown, Check, Edit2, AlertTriangle, ArrowRightLeft } from "lucide-react";
import { ThemeToggle } from '../components/ThemeToggle';

export const Vehicles = () => {
    const [vehicles, setVehicles] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");

    // Modal & Dropdown States
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingVehicle, setEditingVehicle] = useState(null);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [customerSearch, setCustomerSearch] = useState("");
    const dropdownRef = useRef(null);

    // Confirmation Popup State
    const [transferConfirm, setTransferConfirm] = useState({ show: false, existingOwner: null });

    const [formData, setFormData] = useState({
        registrationNumber: '',
        brand: '',
        model: '',
        engineNumber: '',
        chassisNumber: '',
        note: '',
        customerId: '',
        customerName: ''
    });

    const [historyModal, setHistoryModal] = useState({ open: false, data: [], plate: "" });

    const handleViewHistory = async (plate) => {
        try {
            const res = await vehicleApi.getHistory(plate); // Ensure this is in your vehicleApi.js
            setHistoryModal({ open: true, data: res.data, plate: plate });
        } catch (err) {
            console.error("Error fetching history", err);
        }
    };

    useEffect(() => {
        fetchVehicles();
        fetchCustomers();
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setIsDropdownOpen(false);
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const fetchVehicles = async () => {
        setLoading(true);
        try {
            const res = await vehicleApi.getAll();
            setVehicles(res.data);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const fetchCustomers = async () => {
        try {
            const res = await customerApi.getAll();
            setCustomers(res.data);
        } catch (err) { console.error(err); }
    };

    const handleOpenModal = (vehicle = null) => {
        if (vehicle) {
            setEditingVehicle(vehicle);
            setFormData({
                ...vehicle,
                customerId: vehicle.customer?.id,
                customerName: vehicle.customer?.name
            });
        } else {
            setEditingVehicle(null);
            setFormData({ registrationNumber: '', brand: '', model: '', engineNumber: '', chassisNumber: '', note: '', customerId: '', customerName: '' });
        }
        setIsModalOpen(true);
    };

    // Main Submit Handler with "Existing Check" logic
    // Vehicles.jsx - Inside handleSubmit
    const handleSubmit = async (e) => {
        if (e) e.preventDefault();

        // PHASE 1: PRE-CHECK (Only if we aren't editing and haven't confirmed transfer yet)
        if (!editingVehicle && !transferConfirm.show) {
            try {
                // Check if this plate exists in our DB
                const checkRes = await vehicleApi.getByPlate(formData.registrationNumber);

                if (checkRes.data) {
                    const existingOwner = checkRes.data.customer;

                    // If it exists under a DIFFERENT customer, show the popup
                    if (existingOwner.id !== formData.customerId) {
                        setTransferConfirm({
                            show: true,
                            existingOwner: existingOwner.name
                        });
                        return; // PAUSE HERE: wait for user to click "Yes, Transfer"
                    }
                }
            } catch (err) {
                // 404 error is good here - it means the vehicle is new. Proceed to save.
            }
        }

        // PHASE 2: ACTUAL SAVE/TRANSFER
        try {
            setLoading(true);
            if (editingVehicle) {
                await vehicleApi.update(editingVehicle.id, formData);
            } else {
                // This call now handles both "New Create" and "Transfer" on the backend
                await vehicleApi.create(formData.customerId, formData);
            }

            // Success Cleanup
            setIsModalOpen(false);
            setTransferConfirm({ show: false, existingOwner: null });
            fetchVehicles(); // Refresh the table
        } catch (err) {
            // This is where you were seeing "Plate number already exists" 
            // because the backend registerVehicle was too strict.
            alert(err.response?.data?.message || "An error occurred");
        } finally {
            setLoading(false);
        }
    };
    const filteredCustomers = customers.filter(c =>
        c.name.toLowerCase().includes(customerSearch.toLowerCase()) || c.primaryPhone.includes(customerSearch)
    );

    return (
        <div className="flex min-h-screen bg-background text-foreground transition-all duration-300">
            <Sidebar />

            <main className="flex-1 p-8 ml-64 overflow-y-auto">
                <div className="max-w-7xl mx-auto">
                    <div className="flex justify-between items-center mb-10">
                        <div className="flex justify-between items-center mb-8">
                            <div>
                                <h1 className="text-3xl font-black tracking-tighter uppercase text-primary">Vehicales Section</h1>
                                <p className="text-xs font-bold text-muted-foreground tracking-widest uppercase">Manage Vehicales</p>
                            </div>
                        </div>
                        <ThemeToggle />
                    </div>

                    <div className="flex gap-4 mb-8 items-center bg-card p-4 rounded-2xl border border-border animate-fade-in-delay-1">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                            <input type="text" placeholder="Filter by plate..." className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-xl outline-none focus:ring-2 focus:ring-primary" />
                        </div>
                        <button onClick={() => handleOpenModal()} className="cosmic-button flex items-center gap-2 h-[45px]">
                            <Plus size={20} /> New Vehicle
                        </button>
                    </div>

                    {/* Vehicles Table */}
                    <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-xl animate-fade-in-delay-2">
                        <table className="w-full text-left">
                            <thead className="bg-muted/30 border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
                                <tr>
                                    <th className="p-5">Vehicle</th>
                                    <th className="p-5">Current Owner</th>
                                    <th className="p-5">Technical Detail</th>
                                    <th className="p-5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {vehicles.filter(v => v.isActive).map((v) => (
                                    <tr key={v.id} className="hover:bg-primary/5 transition-all group">
                                        <td className="p-5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center font-bold">
                                                    <Car size={20} />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-sm uppercase tracking-wider">{v.registrationNumber}</p>
                                                    <p className="text-[10px] text-muted-foreground uppercase">{v.brand} {v.model}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-5">
                                            <div className="text-sm font-medium">{v.customer?.name}</div>
                                            <div className="text-[10px] text-muted-foreground">{v.customer?.primaryPhone}</div>
                                        </td>
                                        <td className="p-5 text-[11px] text-muted-foreground font-mono">
                                            <div>ENG: {v.engineNumber || 'N/A'}</div>
                                            <div>CHS: {v.chassisNumber || 'N/A'}</div>
                                        </td>
                                        <td className="p-5 text-right">
                                            <div className="flex justify-end gap-2"> {/* Added a wrapper div */}
                                                <button
                                                    onClick={() => handleOpenModal(v)}
                                                    className="p-2 hover:bg-primary hover:text-white text-primary rounded-lg transition-all"
                                                >
                                                    <Edit2 size={16} />
                                                </button>

                                                <button
                                                    onClick={() => handleViewHistory(v.registrationNumber)}
                                                    className="p-2 hover:bg-amber-500/10 hover:text-amber-500 text-amber-500 rounded-lg transition-all"
                                                    title="View History"
                                                >
                                                    <ArrowRightLeft size={16} />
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

            {/* Main Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="bg-card w-full max-w-2xl rounded-3xl border border-border shadow-2xl animate-in zoom-in-95 overflow-hidden">

                        {/* THE TRANSFER POPUP (Conditional Overlay inside Modal) */}
                        {transferConfirm.show && (
                            <div className="absolute inset-0 z-[110] bg-background/95 flex flex-col items-center justify-center p-8 text-center animate-in fade-in zoom-in-95">
                                <div className="w-20 h-20 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center mb-6">
                                    <AlertTriangle size={40} />
                                </div>
                                <h3 className="text-2xl font-bold mb-2">Existing Registration</h3>
                                <p className="text-muted-foreground mb-6 max-w-md">
                                    Vehicle <span className="text-foreground font-bold">{formData.registrationNumber}</span> is currently assigned to
                                    <span className="text-primary font-bold"> {transferConfirm.existingOwner}</span>.
                                    Do you want to transfer it to <span className="text-foreground font-bold">{formData.customerName}</span>?
                                </p>
                                <div className="flex gap-4 w-full max-w-sm">
                                    <button onClick={() => handleSubmit()} className="flex-1 py-3 bg-primary text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-all">
                                        <ArrowRightLeft size={18} /> Yes, Transfer
                                    </button>
                                    <button onClick={() => setTransferConfirm({ show: false, existingOwner: null })} className="flex-1 py-3 bg-muted border border-border rounded-xl font-bold hover:bg-muted/80 transition-all">
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        )}

                        <div className="p-6 border-b border-border flex justify-between items-center bg-muted/20">
                            <h2 className="text-xl font-bold flex items-center gap-2"><Car className="text-primary" /> {editingVehicle ? 'Edit Specs' : 'Register Vehicle'}</h2>
                            <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-red-500/10 hover:text-red-500 rounded-full"><X /></button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-8 space-y-6">
                            {/* Owner Select */}
                            <div className="relative" ref={dropdownRef}>
                                <label className="text-xs font-bold uppercase text-muted-foreground ml-1 mb-2 block">Assign Owner</label>
                                <div onClick={() => !editingVehicle && setIsDropdownOpen(!isDropdownOpen)}
                                    className={cn("w-full px-4 py-3 bg-background border border-border rounded-xl flex justify-between items-center", !editingVehicle ? "cursor-pointer" : "opacity-60")}>
                                    <span className={formData.customerName ? "text-foreground font-medium" : "text-muted-foreground"}>{formData.customerName || "Search customer..."}</span>
                                    {!editingVehicle && <ChevronDown size={18} />}
                                </div>
                                {isDropdownOpen && (
                                    <div className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-2xl shadow-2xl z-50 overflow-hidden">
                                        <div className="p-3 border-b border-border bg-muted/30">
                                            <input autoFocus placeholder="Name or phone..." className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm outline-none"
                                                value={customerSearch} onChange={(e) => setCustomerSearch(e.target.value)} />
                                        </div>
                                        <ul className="max-h-40 overflow-y-auto">
                                            {filteredCustomers.map(c => (
                                                <li key={c.id} onClick={() => { setFormData({ ...formData, customerId: c.id, customerName: c.name }); setIsDropdownOpen(false); }}
                                                    className="px-4 py-2 hover:bg-primary/10 cursor-pointer text-sm flex justify-between">
                                                    <span>{c.name}</span><span className="text-[10px] opacity-50">{c.primaryPhone}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2 md:col-span-1">
                                    <label className="text-xs font-bold uppercase text-muted-foreground ml-1">Plate Number</label>
                                    <input required className="w-full px-4 py-2.5 bg-background border border-border rounded-xl outline-none"
                                        value={formData.registrationNumber} onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })} />
                                </div>
                                <div className="col-span-2 md:col-span-1">
                                    <label className="text-xs font-bold uppercase text-muted-foreground ml-1">Brand</label>
                                    <input required className="w-full px-4 py-2.5 bg-background border border-border rounded-xl outline-none"
                                        value={formData.brand} onChange={(e) => setFormData({ ...formData, brand: e.target.value })} />
                                </div>
                                <div className="col-span-2 md:col-span-1">
                                    <label className="text-xs font-bold uppercase text-muted-foreground ml-1">Model</label>
                                    <input required className="w-full px-4 py-2.5 bg-background border border-border rounded-xl outline-none"
                                        value={formData.model} onChange={(e) => setFormData({ ...formData, model: e.target.value })} />
                                </div>
                                <div className="col-span-2 md:col-span-1">
                                    <label className="text-xs font-bold uppercase text-muted-foreground ml-1">Engine No.</label>
                                    <input className="w-full px-4 py-2.5 bg-background border border-border rounded-xl outline-none"
                                        value={formData.engineNumber} onChange={(e) => setFormData({ ...formData, engineNumber: e.target.value })} />
                                </div>
                                <div className="col-span-2 md:col-span-1">
                                    <label className="text-xs font-bold uppercase text-muted-foreground ml-1">Chassis No.</label>
                                    <input className="w-full px-4 py-2.5 bg-background border border-border rounded-xl outline-none"
                                        value={formData.chassisNumber} onChange={(e) => setFormData({ ...formData, chassisNumber: e.target.value })} />
                                </div>
                                <div className="col-span-2">
                                    <label className="text-xs font-bold uppercase text-amber-500 ml-1">Notes</label>
                                    <textarea rows="2" className="w-full px-4 py-2.5 bg-background border border-border rounded-xl outline-none"
                                        value={formData.note} onChange={(e) => setFormData({ ...formData, note: e.target.value })} />
                                </div>
                            </div>

                            <button type="submit" className="w-full cosmic-button py-4 flex justify-center items-center gap-2 text-lg">
                                <Save size={20} /> {editingVehicle ? 'Update Records' : 'Complete Entry'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};