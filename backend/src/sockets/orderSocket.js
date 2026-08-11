let ioInstance = null;

const initSocket = (io) => {
  ioInstance = io;

  io.on('connection', (socket) => {
    console.log(`[Socket.IO] Client connected: ${socket.id}`);

    // Join specific order room
    socket.on('join_order', (orderId) => {
      if (orderId) {
        socket.join(`order_${orderId}`);
        console.log(`[Socket.IO] Socket ${socket.id} joined room order_${orderId}`);
      }
    });

    // Join admin room
    socket.on('join_admin', () => {
      socket.join('admin_room');
      console.log(`[Socket.IO] Socket ${socket.id} joined admin_room`);
    });

    socket.on('disconnect', () => {
      console.log(`[Socket.IO] Client disconnected: ${socket.id}`);
    });
  });
};

const emitOrderStatusUpdate = (orderId, newStatus, orderData) => {
  if (ioInstance) {
    // Notify user listening to order room
    ioInstance.to(`order_${orderId}`).emit('order_status_changed', {
      orderId,
      status: newStatus,
      order: orderData,
    });

    // Notify admin room
    ioInstance.to('admin_room').emit('admin_order_updated', {
      orderId,
      status: newStatus,
      order: orderData,
    });

    console.log(`[Socket.IO] Emitted order_status_changed for order ${orderId} -> ${newStatus}`);
  }
};

const emitNewOrderToAdmin = (orderData) => {
  if (ioInstance) {
    ioInstance.to('admin_room').emit('new_order_received', orderData);
    console.log(`[Socket.IO] Emitted new_order_received to admin_room for order ${orderData._id}`);
  }
};

module.exports = { initSocket, emitOrderStatusUpdate, emitNewOrderToAdmin };
