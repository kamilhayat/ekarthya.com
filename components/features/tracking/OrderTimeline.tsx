"use client";

import { Order } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { CheckCircle2, Clock, Truck, PackageCheck, Sparkles, MapPin, Phone, User, Calendar } from "lucide-react";
import { motion } from "framer-motion";

interface OrderTimelineProps {
  order: Order;
}

const STAGES = [
  { key: "Order Placed", label: "Order Placed", desc: "Received & verified" },
  { key: "Arranging", label: "Arranging Flora / DIY Kit", desc: "Crafted by florist" },
  { key: "Quality Inspected", label: "Inspected & Gift Wrapped", desc: "Ribbon & card attached" },
  { key: "Out for Delivery", label: "Out for Delivery", desc: "Courier on the way" },
  { key: "Delivered", label: "Delivered", desc: "Handed over with love" },
];

export default function OrderTimeline({ order }: OrderTimelineProps) {
  const currentStageIndex = STAGES.findIndex(
    (s) => s.key.toLowerCase() === order.status.toLowerCase()
  );
  const activeIndex = currentStageIndex >= 0 ? currentStageIndex : 0;

  return (
    <div className="space-y-8">
      
      {/* Order Header Summary Card */}
      <div className="p-6 sm:p-8 rounded-3xl glass-card border border-white/80 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-pink-100">
          <div>
            <span className="text-xs font-semibold text-[#8A9A86] uppercase tracking-wider">Tracking Order</span>
            <h2 className="font-serif text-3xl font-bold text-[#0F382C] mt-1">#{order.id}</h2>
            <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#D9777F]" />
              Placed on {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
            </p>
          </div>

          <div className="sm:text-right">
            <span className="px-4 py-2 rounded-full bg-[#0F382C] text-white text-xs font-bold inline-block shadow-md">
              Current Status: {order.status}
            </span>
            <p className="text-xs text-gray-500 mt-2">Expected Delivery: <strong className="text-gray-800">{order.deliveryDate}</strong></p>
          </div>
        </div>

        {/* Visual 5-Stage Stepper Progress Bar */}
        <div className="py-4">
          <div className="relative flex items-center justify-between max-w-3xl mx-auto">
            {/* Connecting Line */}
            <div className="absolute top-1/2 left-0 right-0 h-1 bg-gray-200 -translate-y-1/2 -z-0" />
            <motion.div
              initial={{ width: "0%" }}
              animate={{ width: `${(activeIndex / (STAGES.length - 1)) * 100}%` }}
              transition={{ duration: 0.8 }}
              className="absolute top-1/2 left-0 h-1 bg-gradient-to-r from-[#0F382C] to-[#D9777F] -translate-y-1/2 -z-0"
            />

            {/* Stepper Nodes */}
            {STAGES.map((stage, idx) => {
              const isCompleted = idx <= activeIndex;
              const isCurrent = idx === activeIndex;

              return (
                <div key={stage.key} className="relative z-10 flex flex-col items-center group">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                      isCompleted
                        ? "bg-[#0F382C] text-white shadow-lg ring-4 ring-pink-100"
                        : "bg-white border-2 border-gray-300 text-gray-400"
                    } ${isCurrent ? "scale-110 ring-4 ring-[#D9777F]/40" : ""}`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <span className="text-xs font-bold">{idx + 1}</span>
                    )}
                  </div>

                  <div className="text-center mt-3 hidden sm:block max-w-[120px]">
                    <p className={`text-xs font-bold ${isCurrent ? "text-[#0F382C]" : "text-gray-500"}`}>
                      {stage.label}
                    </p>
                    <p className="text-[10px] text-gray-400 mt-0.5">{stage.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Courier Driver & Delivery Info Card */}
        {order.courierDetails && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
            <div className="p-4 rounded-2xl bg-[#FFF0F2]/70 border border-pink-100 flex items-center gap-3">
              <div className="p-3 rounded-xl bg-white text-[#D9777F] shadow-sm">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium">Assigned Delivery Driver</p>
                <p className="font-semibold text-sm text-gray-900">{order.courierDetails.driverName}</p>
                <p className="text-xs text-gray-600 flex items-center gap-1 mt-0.5">
                  <Phone className="w-3 h-3 text-[#D9777F]" /> {order.courierDetails.contact}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100 flex items-center gap-3">
              <div className="p-3 rounded-xl bg-white text-[#0F382C] shadow-sm">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium">Shipping Address</p>
                <p className="font-semibold text-xs text-gray-900 line-clamp-1">{order.shippingAddress}</p>
                <p className="text-[11px] text-gray-500 mt-0.5">Customer: {order.customerName}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Ordered Items Breakdown */}
      <div className="p-6 rounded-3xl glass-card border border-white/80 space-y-4">
        <h3 className="font-serif text-xl font-bold text-[#0F382C]">Order Package Breakdown</h3>
        <div className="divide-y divide-gray-100">
          {order.items.map((item, index) => (
            <div key={`${item.id}-${index}`} className="py-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                {item.image && (
                  <img src={item.image} alt={item.name} className="w-14 h-14 rounded-xl object-cover" />
                )}
                <div>
                  <h4 className="text-sm font-semibold text-gray-900">{item.name}</h4>
                  <p className="text-xs text-[#D9777F]">Ribbon Wrap: {item.ribbon}</p>
                  {item.giftNote && (
                    <p className="text-[11px] text-gray-500 italic">Card note: "{item.giftNote}"</p>
                  )}
                </div>
              </div>

              <div className="text-right">
                <p className="text-sm font-bold text-gray-900">{formatCurrency(item.price * item.quantity)}</p>
                <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-gray-100 flex justify-between items-center font-bold text-[#0F382C]">
          <span>Total Paid</span>
          <span className="text-lg">{formatCurrency(order.totalAmount)}</span>
        </div>
      </div>

    </div>
  );
}
