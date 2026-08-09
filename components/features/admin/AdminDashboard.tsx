"use client";

import { useState } from "react";
import { useOrders } from "@/lib/context/OrderContext";
import { formatCurrency } from "@/lib/utils";
import { Order, Product } from "@/types";
import { LayoutDashboard, Package, ShoppingBag, DollarSign, Clock, Plus, CheckCircle, RefreshCw, X, Sparkles } from "lucide-react";

export default function AdminDashboard() {
  const { orders, products, updateOrderStatus, addProduct } = useOrders();
  const [activeTab, setActiveTab] = useState<"orders" | "inventory">("orders");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  
  // Add Product Form Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Fresh Bouquets");
  const [newPrice, setNewPrice] = useState("");
  const [newStock, setNewStock] = useState("15");
  const [newImage, setNewImage] = useState("");
  const [newDesc, setNewDesc] = useState("");

  const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
  const activeOrders = orders.filter((o) => o.status !== "Delivered");

  const filteredOrders = statusFilter === "All"
    ? orders
    : orders.filter((o) => o.status.toLowerCase() === statusFilter.toLowerCase());

  const handleAddProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newPrice) return;

    addProduct({
      name: newTitle,
      category: newCategory,
      price: Number(newPrice),
      stock: Number(newStock),
      image: newImage || "https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=800&q=80",
      description: newDesc || "Handcrafted aesthetic arrangement.",
      ribbonOptions: ["Blush Pink", "Champagne Gold"]
    });

    setIsAddModalOpen(false);
    setNewTitle("");
    setNewPrice("");
    setNewDesc("");
    setNewImage("");
  };

  return (
    <div className="space-y-8">
      
      {/* Top Header & Metrics Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#0F382C]">Studio Admin Dashboard</h1>
          <p className="text-xs text-gray-500 mt-1">Manage orders, update live delivery status, and edit botanical catalog.</p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="btn-primary px-5 py-3 rounded-2xl text-sm font-semibold flex items-center gap-2 shadow-md self-start md:self-auto"
        >
          <Plus className="w-4 h-4" /> Add New Bouquet / Craft
        </button>
      </div>

      {/* Analytics Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-6 rounded-3xl glass-card border border-white/80 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Total Sales</span>
            <div className="p-2.5 rounded-xl bg-emerald-100/60 text-[#0F382C]">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <p className="font-serif text-2xl font-bold text-[#0F382C] mt-2">{formatCurrency(totalRevenue)}</p>
          <p className="text-[11px] text-emerald-600 mt-1 font-medium">From {orders.length} total orders</p>
        </div>

        <div className="p-6 rounded-3xl glass-card border border-white/80 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Active Orders</span>
            <div className="p-2.5 rounded-xl bg-pink-100/60 text-[#D9777F]">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <p className="font-serif text-2xl font-bold text-[#0F382C] mt-2">{activeOrders.length}</p>
          <p className="text-[11px] text-[#D9777F] mt-1 font-medium">In preparation or out for delivery</p>
        </div>

        <div className="p-6 rounded-3xl glass-card border border-white/80 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Products Listed</span>
            <div className="p-2.5 rounded-xl bg-amber-100/60 text-amber-700">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <p className="font-serif text-2xl font-bold text-[#0F382C] mt-2">{products.length}</p>
          <p className="text-[11px] text-amber-700 mt-1 font-medium">Active in store catalog</p>
        </div>

        <div className="p-6 rounded-3xl glass-card border border-white/80 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Completed</span>
            <div className="p-2.5 rounded-xl bg-emerald-100/60 text-emerald-800">
              <CheckCircle className="w-5 h-5" />
            </div>
          </div>
          <p className="font-serif text-2xl font-bold text-[#0F382C] mt-2">
            {orders.filter((o) => o.status === "Delivered").length}
          </p>
          <p className="text-[11px] text-emerald-700 mt-1 font-medium">Delivered to customers</p>
        </div>
      </div>

      {/* Tab Switcher: Orders vs Inventory */}
      <div className="flex items-center gap-4 border-b border-gray-200 pb-2">
        <button
          onClick={() => setActiveTab("orders")}
          className={`pb-2 text-sm font-bold transition-all relative ${
            activeTab === "orders" ? "text-[#0F382C]" : "text-gray-400 hover:text-gray-600"
          }`}
        >
          Orders Management ({orders.length})
          {activeTab === "orders" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0F382C] rounded-full" />
          )}
        </button>

        <button
          onClick={() => setActiveTab("inventory")}
          className={`pb-2 text-sm font-bold transition-all relative ${
            activeTab === "inventory" ? "text-[#0F382C]" : "text-gray-400 hover:text-gray-600"
          }`}
        >
          Product Inventory ({products.length})
          {activeTab === "inventory" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0F382C] rounded-full" />
          )}
        </button>
      </div>

      {/* TAB 1: ORDERS TABLE */}
      {activeTab === "orders" && (
        <div className="p-6 rounded-3xl glass-card border border-white/80 shadow-lg space-y-4">
          
          {/* Status Filter Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {["All", "Order Placed", "Arranging", "Quality Inspected", "Out for Delivery", "Delivered"].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                  statusFilter === st
                    ? "bg-[#0F382C] text-white"
                    : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {/* Orders Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50/80 text-gray-500 uppercase tracking-wider font-semibold border-b border-gray-100">
                <tr>
                  <th className="p-3.5 rounded-l-xl">Order ID</th>
                  <th className="p-3.5">Customer & Phone</th>
                  <th className="p-3.5">Items</th>
                  <th className="p-3.5">Amount</th>
                  <th className="p-3.5">Live Status</th>
                  <th className="p-3.5 rounded-r-xl">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium text-gray-800">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-pink-50/40 transition-colors">
                    <td className="p-3.5 font-mono font-bold text-[#0F382C]">#{order.id}</td>
                    <td className="p-3.5">
                      <p className="font-semibold text-gray-900">{order.customerName}</p>
                      <p className="text-[11px] text-gray-500">{order.phone}</p>
                    </td>
                    <td className="p-3.5">
                      <span className="line-clamp-1">{order.items.map((i) => i.name).join(", ")}</span>
                    </td>
                    <td className="p-3.5 font-bold text-[#0F382C]">{formatCurrency(order.totalAmount)}</td>
                    <td className="p-3.5">
                      <span className="px-3 py-1 rounded-full bg-pink-100/80 text-[#D9777F] font-bold text-[11px]">
                        {order.status}
                      </span>
                    </td>
                    <td className="p-3.5">
                      {/* Live Status Dropdown */}
                      <select
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value as Order['status'])}
                        className="px-2.5 py-1.5 rounded-xl border border-gray-300 text-xs bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#D9777F]"
                      >
                        <option value="Order Placed">Order Placed</option>
                        <option value="Arranging">Arranging</option>
                        <option value="Quality Inspected">Quality Inspected</option>
                        <option value="Out for Delivery">Out for Delivery</option>
                        <option value="Delivered">Delivered</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: INVENTORY LIST */}
      {activeTab === "inventory" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {products.map((prod) => (
            <div key={prod.id} className="p-4 rounded-3xl glass-card border border-white/80 space-y-3 flex flex-col justify-between">
              <div className="aspect-video rounded-2xl overflow-hidden bg-gray-100">
                <img src={prod.image} alt={prod.name} className="w-full h-full object-cover" />
              </div>

              <div>
                <span className="text-[10px] uppercase tracking-wider font-semibold text-[#8A9A86]">{prod.category}</span>
                <h4 className="font-serif font-bold text-gray-900 line-clamp-1">{prod.name}</h4>
                <p className="text-xs text-gray-500 line-clamp-2 mt-0.5">{prod.description}</p>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                <span className="font-bold text-[#0F382C] text-sm">{formatCurrency(prod.price)}</span>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800">
                  Stock: {prod.stock}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ADD PRODUCT MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md glass-modal rounded-3xl p-6 space-y-4 border border-white/80 shadow-2xl relative">
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-serif text-xl font-bold text-[#0F382C]">Add New Item to Catalog</h3>

            <form onSubmit={handleAddProductSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Item Title *</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Lavender & Eucalyptus Dream"
                  className="w-full p-2.5 rounded-xl border border-gray-200 bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-gray-200 bg-white"
                  >
                    <option value="Fresh Bouquets">Fresh Bouquets</option>
                    <option value="Handmade DIY Kits">Handmade DIY Kits</option>
                    <option value="Preserved Flora">Preserved Flora</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    required
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    placeholder="1999"
                    className="w-full p-2.5 rounded-xl border border-gray-200 bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Image URL</label>
                <input
                  type="url"
                  value={newImage}
                  onChange={(e) => setNewImage(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full p-2.5 rounded-xl border border-gray-200 bg-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Handcrafted arrangement details..."
                  className="w-full p-2.5 rounded-xl border border-gray-200 bg-white resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl btn-primary font-bold text-sm shadow-md mt-2"
              >
                Publish Product to Storefront
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
