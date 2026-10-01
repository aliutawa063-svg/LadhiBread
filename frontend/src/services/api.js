const API_URL = import.meta.env.VITE_API_URL;


function authHeaders() {
  const token = localStorage.getItem("ladhibread_token");

  return {
    Authorization: `Bearer ${token}`,
  };
}

async function adminFetch(url, options = {}) {
  const token = localStorage.getItem("ladhibread_admin_token");

  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options.headers || {}),
      Authorization: `Bearer ${token}`,
    },
  });

  if (response.status === 401) {
    localStorage.removeItem("ladhibread_admin_token");
    localStorage.removeItem("ladhibread_admin");

    window.dispatchEvent(
      new Event("adminSessionExpired")
    );

    throw new Error("Admin session expired");
  }

  return response;
}

export async function registerUser(userData) {
  const params = new URLSearchParams();

  params.append("name", userData.name);
  params.append("email", userData.email);
  params.append("phone", userData.phone);
  params.append("password", userData.password);

  const response = await fetch(
    `${API_URL}/api/auth/register?${params.toString()}`,
    {
      method: "POST",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Registration failed"
    );
  }

  return data;
}

export async function loginUser(
  email,
  password
) {
  const params = new URLSearchParams();

  params.append("email", email);
  params.append("password", password);

  const response = await fetch(
    `${API_URL}/api/auth/login?${params.toString()}`,
    {
      method: "POST",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Login failed"
    );
  }

  return data;
}

export async function forgotPassword(email) {
  const params = new URLSearchParams();

  params.append("email", email);

  const response = await fetch(
    `${API_URL}/api/auth/forgot-password?${params.toString()}`,
    {
      method: "POST",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to request password reset"
    );
  }

  return data;
}


export async function resetPassword(
  token,
  newPassword
) {
  const response = await fetch(
    `${API_URL}/api/auth/reset-password`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        token,
        new_password: newPassword,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to reset password"
    );
  }

  return data;
}

// products
export async function getProducts() {
  const response = await fetch(
    `${API_URL}/api/products/`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to load products"
    );
  }

  return data;
}


export async function getProduct(productId) {
  const response = await fetch(
    `${API_URL}/api/products/${productId}`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to load product"
    );
  }

  return data;
}

export async function getBreadOfTheDay() {
  const response = await fetch(
    `${API_URL}/api/products/bread-of-the-day`
  );

  if (!response.ok) {
    throw new Error("Failed to load bread of the day");
  }

  return response.json();
}

// cart

export async function getCart() {
  const response = await fetch(
    `${API_URL}/api/cart/`,
    {
      headers: authHeaders(),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to load cart"
    );
  }

  return data;
}


export async function addToCartAPI(
  productId,
  quantity
) {
  const response = await fetch(
    `${API_URL}/api/cart/?product_id=${productId}&quantity=${quantity}`,
    {
      method: "POST",
      headers: authHeaders(),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to add to cart"
    );
  }

  return data;
}


export async function updateCartAPI(
  itemId,
  quantity
) {
  const response = await fetch(
    `${API_URL}/api/cart/${itemId}?quantity=${quantity}`,
    {
      method: "PATCH",
      headers: authHeaders(),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to update cart"
    );
  }

  return data;
}


export async function removeFromCartAPI(
  itemId
) {
  const response = await fetch(
    `${API_URL}/api/cart/${itemId}`,
    {
      method: "DELETE",
      headers: authHeaders(),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to remove item"
    );
  }

  return data;
}


export async function clearCartAPI() {
  const response = await fetch(
    `${API_URL}/api/cart/`,
    {
      method: "DELETE",
      headers: authHeaders(),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to clear cart"
    );
  }

  return data;
}

// orders

export async function createOrder(
  deliveryMethod,
  deliveryAddress
) {

  const params = new URLSearchParams();

  params.append(
    "delivery_method",
    deliveryMethod
  );

  if (deliveryAddress) {
    params.append(
      "delivery_address",
      deliveryAddress
    );
  }

  const response = await fetch(
    `${API_URL}/api/orders/?${params.toString()}`,
    {
      method: "POST",
      headers: authHeaders(),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to create order"
    );
  }

  return data;
}


export async function getOrders() {

  const response = await fetch(
    `${API_URL}/api/orders/`,
    {
      headers: authHeaders(),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to load orders"
    );
  }

  return data;
}

export async function getPopularToday() {
  const response = await fetch(
    `${API_URL}/api/orders/popular/today`
  );

  if (!response.ok) {
    throw new Error("Failed to load popular products");
  }

  return response.json();
}

export async function getOrder(orderId) {

  const response = await fetch(
    `${API_URL}/api/orders/${orderId}`,
    {
      headers: authHeaders(),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to load order"
    );
  }

  return data;
}

export async function initializePayment(orderId) {

  const response = await fetch(
    `${API_URL}/api/payment/initialize/${orderId}`,
    {
      method: "POST",
      headers: authHeaders(),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to initialize payment"
    );
  }

  return data;
}


// Verify Payment
export async function verifyPayment(reference) {

  const response = await fetch(
    `${API_URL}/api/payment/verify/${reference}`,
    {
      headers: authHeaders(),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Payment verification failed"
    );
  }

  return data;
}

// wishlist
export async function getWishlist() {
  const token = localStorage.getItem("ladhibread_token");

  const response = await fetch(
    `${API_URL}/api/wishlist/`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to load wishlist"
    );
  }

  return data;
}


export async function addToWishlist(productId) {
  const token = localStorage.getItem("ladhibread_token");

  const response = await fetch(
    `${API_URL}/api/wishlist/${productId}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to add to wishlist"
    );
  }

  return data;
}


export async function removeFromWishlist(productId) {
  const token = localStorage.getItem("ladhibread_token");

  const response = await fetch(
    `${API_URL}/api/wishlist/${productId}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to remove from wishlist"
    );
  }

  return data;
}

export async function updateAddress(address) {
  const token = localStorage.getItem("ladhibread_token");

  const response = await fetch(
    `${API_URL}/api/auth/profile/address?address=${encodeURIComponent(address)}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to update address"
    );
  }

  return data;
}

export async function updatePhone(phone) {
  const token = localStorage.getItem("ladhibread_token");

  const response = await fetch(
    `${API_URL}/api/auth/profile/phone?phone=${encodeURIComponent(phone)}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to update phone number"
    );
  }

  return data;
}

// user notifications
export async function getNotifications() {
  const token = localStorage.getItem("ladhibread_token");

  const response = await fetch(
    `${API_URL}/api/notifications/`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to load notifications"
    );
  }

  return data;
}


export async function getUnreadNotificationCount() {
  const token = localStorage.getItem("ladhibread_token");

  const response = await fetch(
    `${API_URL}/api/notifications/unread-count`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to load notification count"
    );
  }

  return data;
}


export async function markNotificationAsRead(
  notificationId
) {
  const token = localStorage.getItem("ladhibread_token");

  const response = await fetch(
    `${API_URL}/api/notifications/${notificationId}/read`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to mark notification as read"
    );
  }

  return data;
}


export async function markAllNotificationsAsRead() {
  const token = localStorage.getItem("ladhibread_token");

  const response = await fetch(
    `${API_URL}/api/notifications/read-all`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to mark notifications as read"
    );
  }

  return data;
}

export async function deleteNotification(notificationId) {
  const token = localStorage.getItem("ladhibread_token");

  const response = await fetch(
    `${API_URL}/api/notifications/${notificationId}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to delete notification"
    );
  }

  return data;
}

export async function updateNotificationSettings(
  orderNotifications,
  promoNotifications
) {
  const token = localStorage.getItem("ladhibread_token");

  const params = new URLSearchParams();

  params.append(
    "order_notifications",
    orderNotifications
  );

  params.append(
    "promo_notifications",
    promoNotifications
  );

  const response = await fetch(
    `${API_URL}/api/auth/profile/notification-settings?${params.toString()}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail ||
      "Failed to update notification settings"
    );
  }

  return data;
}

// Admin
export async function adminLogin(email, password) {
  const response = await fetch(
    `${API_URL}/api/auth/admin-login`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        password,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : "Admin login failed"
    );
  }

  return data;
}

export async function getAdminDashboard() {
  const token = localStorage.getItem("ladhibread_admin_token");

  const response = await adminFetch(
    `${API_URL}/api/admin/dashboard`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to load dashboard");
  }

  return data;
}

export async function getAdminRecentOrders() {
  const token = localStorage.getItem("ladhibread_admin_token");

  const response = await adminFetch(
    `${API_URL}/api/admin/recent-orders`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to load recent orders");
  }

  return data;
}

export async function getAdminSalesOverview(period = "week") {
  const token = localStorage.getItem("ladhibread_admin_token");

  const response = await adminFetch(
    `${API_URL}/api/admin/sales-overview?period=${period}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to load sales overview"
    );
  }

  return data;
}

export async function getAdminOrder(orderId) {
  const token = localStorage.getItem("ladhibread_admin_token");

  const response = await adminFetch(
    `${API_URL}/api/admin/orders/${orderId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to load order");
  }

  return data;
}

export async function updateAdminOrderStatus(orderId, status) {
  const token = localStorage.getItem("ladhibread_admin_token");

  const response = await adminFetch(
    `${API_URL}/api/admin/orders/${orderId}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        status,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to update order status"
    );
  }

  return data;
}

export async function getAdminOrders() {
  const token = localStorage.getItem("ladhibread_admin_token");

  const response = await adminFetch(
    `${API_URL}/api/admin/orders`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to load orders"
    );
  }

  return data;
}

// Admin Customer
export async function getAdminCustomers() {
  const token = localStorage.getItem("ladhibread_admin_token");

  const response = await adminFetch(
    `${API_URL}/api/admin/customers`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to load customers"
    );
  }

  return data;
}

export async function getAdminCustomer(customerId) {
  const token = localStorage.getItem("ladhibread_admin_token");

  const response = await adminFetch(
    `${API_URL}/api/admin/customers/${customerId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to load customer"
    );
  }

  return data;
}

export async function updateCustomerStatus(
  customerId,
  isActive
) {
  const token = localStorage.getItem(
    "ladhibread_admin_token"
  );

  const response = await adminFetch(
    `${API_URL}/api/admin/customers/${customerId}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        is_active: isActive,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to update customer status"
    );
  }

  return data;
}

export async function updateCustomerAddress(
  customerId,
  address
) {
  const token = localStorage.getItem(
    "ladhibread_admin_token"
  );

  const response = await adminFetch(
    `${API_URL}/api/admin/customers/${customerId}/address`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        address,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to update address"
    );
  }

  return data;
}



// Admin Products
export async function getAdminProducts() {
  const token = localStorage.getItem("ladhibread_admin_token");

  const response = await adminFetch(
    `${API_URL}/api/admin/products`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to load products"
    );
  }

  return data;
}

export async function createAdminProduct(productData) {
  const token = localStorage.getItem("ladhibread_admin_token");

  const response = await adminFetch(
    `${API_URL}/api/admin/products`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(productData),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to create product");
  }

  return data;
}

export async function uploadAdminProductImage(productId, image) {
  const token = localStorage.getItem("ladhibread_admin_token");

  const formData = new FormData();
  formData.append("image", image);

  const response = await adminFetch(
    `${API_URL}/api/admin/products/${productId}/image`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to upload image");
  }

  return data;
}

export async function updateAdminProduct(productId, productData) {
  const token = localStorage.getItem("ladhibread_admin_token");

  const response = await adminFetch(
    `${API_URL}/api/admin/products/${productId}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(productData),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to update product");
  }

  return data;
}

export async function getAdminProduct(productId) {
  const token = localStorage.getItem("ladhibread_admin_token");

  const response = await adminFetch(
    `${API_URL}/api/admin/products/${productId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to load product"
    );
  }

  return data;
}

export async function deleteAdminProduct(productId) {
  const token = localStorage.getItem("ladhibread_admin_token");

  const response = await adminFetch(
    `${API_URL}/api/admin/products/${productId}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to delete product"
    );
  }

  return data;
}

// Admin promotion
export async function getPromotionRecipientCount() {
  const token = localStorage.getItem("ladhibread_admin_token");

  const response = await adminFetch(
    `${API_URL}/api/admin/notifications/promotion/recipients`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to load recipient count"
    );
  }

  return data;
}

export async function sendPromotionNotification(title, message) {
  const token = localStorage.getItem("ladhibread_admin_token");

  const params = new URLSearchParams();

  params.append("title", title);
  params.append("message", message);

  const response = await adminFetch(
    `${API_URL}/api/admin/notifications/promotion?${params.toString()}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to send notification"
    );
  }

  return data;
}

// admin payments
export async function getAdminPayments() {
  const token = localStorage.getItem("ladhibread_admin_token");

  const response = await adminFetch(
    `${API_URL}/api/admin/payments`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to load payments"
    );
  }

  return data;
}

export async function getAdminPayment(paymentId) {
  const token = localStorage.getItem("ladhibread_admin_token");

  const response = await adminFetch(
    `${API_URL}/api/admin/payments/${encodeURIComponent(paymentId)}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to load payment");
  }

  return data;
}

// reports
export async function getAdminReports(period = "7days") {
  const token = localStorage.getItem("ladhibread_admin_token");

  const response = await adminFetch(
    `${API_URL}/api/admin/reports?period=${period}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to load reports"
    );
  }

  return data;
}

// settings profile
export async function getAdminProfile() {
  const token = localStorage.getItem("ladhibread_admin_token");

  const response = await adminFetch(
    `${API_URL}/api/auth/admin-profile`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to load admin profile");
  }

  return data;
}

// profile
export async function updateAdminProfile(profile) {
  const token = localStorage.getItem("ladhibread_admin_token");

  const response = await adminFetch(
    `${API_URL}/api/auth/admin-profile`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(profile),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to update admin profile");
  }

  return data;
}

// store
export async function getStoreSettings() {
  const token = localStorage.getItem("ladhibread_admin_token");

  const response = await adminFetch(
    `${API_URL}/api/auth/store-settings`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to load store settings"
    );
  }

  return data;
}


export async function updateStoreSettings(settings) {
  const token = localStorage.getItem("ladhibread_admin_token");

  const response = await adminFetch(
    `${API_URL}/api/auth/store-settings`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(settings),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to update store settings"
    );
  }

  return data;
}

// admin notifications
export async function getAdminNotificationSettings() {
  const token = localStorage.getItem("ladhibread_admin_token");

  const response = await adminFetch(
    `${API_URL}/api/auth/admin-notification-settings`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to load notification settings"
    );
  }

  return data;
}


export async function updateAdminNotificationSettings(settings) {
  const token = localStorage.getItem("ladhibread_admin_token");

  const response = await adminFetch(
    `${API_URL}/api/auth/admin-notification-settings`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(settings),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to update notification settings"
    );
  }

  return data;
}

// admin security
export async function changeAdminPassword(passwordData) {
  const token = localStorage.getItem("ladhibread_admin_token");

  const response = await adminFetch(
    `${API_URL}/api/auth/admin-password`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(passwordData),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to change password"
    );
  }

  return data;
}

export async function getAdminNotifications() {
  const token = localStorage.getItem("ladhibread_admin_token");

  const response = await adminFetch(
    `${API_URL}/api/admin/notifications`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to load admin notifications"
    );
  }

  return data;
}

export async function markAdminNotificationRead(notificationId) {
  const token = localStorage.getItem("ladhibread_admin_token");

  const response = await adminFetch(
    `${API_URL}/api/admin/notifications/${notificationId}/read`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to mark notification as read"
    );
  }

  return data;
}
// }delete notification
export async function deleteAdminNotification(notificationId) {
  const token = localStorage.getItem("ladhibread_admin_token");

  const response = await adminFetch(
    `${API_URL}/api/admin/notifications/${notificationId}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to delete notification"
    );
  }

  return data;
}


export async function getAdminUnreadNotificationCount() {
  const token = localStorage.getItem("ladhibread_admin_token");

  const response = await adminFetch(
    `${API_URL}/api/admin/notifications`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to load notifications"
    );
  }

  return data.filter(
    (notification) => !notification.is_read
  ).length;
}

export async function updateProfile(name, profilePicture) {
  const formData = new FormData();

  formData.append("name", name);

  if (profilePicture) {
    formData.append("profile_picture", profilePicture);
  }

  const response = await fetch(`${API_URL}/api/auth/profile`, {
    method: "PUT",
    headers: authHeaders(),
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to update profile");
  }

  return data;
}