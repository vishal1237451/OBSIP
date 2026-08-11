import React from 'react';
import { Clock, ChefHat, Truck, CheckCircle2 } from 'lucide-react';

export const StatusBadge = ({ status }) => {
  switch (status) {
    case 'Order Received':
      return (
        <span className="badge badge-received">
          <Clock size={14} className="pulse" /> Order Received
        </span>
      );
    case 'In Kitchen':
      return (
        <span className="badge badge-kitchen">
          <ChefHat size={14} className="pulse" /> In Kitchen
        </span>
      );
    case 'Sent to Delivery':
      return (
        <span className="badge badge-delivery">
          <Truck size={14} className="pulse" /> Sent to Delivery
        </span>
      );
    case 'Delivered':
      return (
        <span className="badge badge-delivered">
          <CheckCircle2 size={14} /> Delivered
        </span>
      );
    default:
      return <span className="badge badge-received">{status}</span>;
  }
};
