// Every template returns { subject, html, text }

const clientUrl = () => process.env.CLIENT_URL || "http://localhost:5173";

// User text must never go into HTML as it is
const escapeHtml = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );

const money = (amount) =>
  `₹${Number(amount).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const layout = (heading, content) => `<!doctype html>
<html>
  <body style="margin:0;background:#f8fafc;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
    <div style="max-width:560px;margin:0 auto;padding:24px;">
      <p style="font-size:20px;font-weight:bold;color:#4f46e5;margin:0 0 16px;">ShopSphere</p>
      <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:24px;">
        <h1 style="font-size:20px;margin:0 0 16px;">${escapeHtml(heading)}</h1>
        ${content}
      </div>
      <p style="font-size:12px;color:#64748b;margin:16px 0 0;">
        This is an automated email from ShopSphere. Please do not reply to it.
      </p>
    </div>
  </body>
</html>`;

const button = (url, label) =>
  `<p style="margin:24px 0;"><a href="${escapeHtml(url)}" style="background:#4f46e5;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:bold;display:inline-block;">${escapeHtml(label)}</a></p>`;

const paragraph = (text) =>
  `<p style="font-size:14px;line-height:1.6;margin:0 0 12px;">${text}</p>`;

const orderUrl = (order) => `${clientUrl()}/orders/${order._id}`;

const orderSummaryHtml = (order) => {
  const { pricing } = order;

  const itemRows = order.items
    .map(
      (item) =>
        `<tr><td style="padding:6px 0;">${escapeHtml(item.name)} &times; ${item.quantity}</td><td style="padding:6px 0;text-align:right;">${money(item.lineTotal)}</td></tr>`,
    )
    .join("");

  const extraRows = [
    pricing.couponDiscount > 0
      ? ["Coupon discount", `- ${money(pricing.couponDiscount)}`]
      : null,
    [
      "Delivery",
      pricing.shippingFee === 0 ? "Free" : money(pricing.shippingFee),
    ],
  ]
    .filter(Boolean)
    .map(
      ([label, value]) =>
        `<tr><td style="padding:4px 0;color:#475569;">${label}</td><td style="padding:4px 0;text-align:right;color:#475569;">${value}</td></tr>`,
    )
    .join("");

  return `<table style="width:100%;border-collapse:collapse;font-size:14px;">
    ${itemRows}
    <tr><td colspan="2" style="border-top:1px solid #e2e8f0;"></td></tr>
    ${extraRows}
    <tr><td style="padding:8px 0;font-weight:bold;">Total</td><td style="padding:8px 0;text-align:right;font-weight:bold;">${money(pricing.total)}</td></tr>
  </table>`;
};

const orderSummaryText = (order) =>
  [
    ...order.items.map(
      (item) => `- ${item.name} x ${item.quantity}: ${money(item.lineTotal)}`,
    ),
    order.pricing.couponDiscount > 0
      ? `Coupon discount: - ${money(order.pricing.couponDiscount)}`
      : null,
    `Delivery: ${order.pricing.shippingFee === 0 ? "Free" : money(order.pricing.shippingFee)}`,
    `Total: ${money(order.pricing.total)}`,
  ]
    .filter(Boolean)
    .join("\n");

const addressHtml = (address) =>
  `${escapeHtml(address.fullName)}<br>${escapeHtml(address.street)}, ${escapeHtml(address.city)}, ${escapeHtml(address.state)} - ${escapeHtml(address.pincode)}<br>Phone: ${escapeHtml(address.phone)}`;

const addressText = (address) =>
  `${address.fullName}\n${address.street}, ${address.city}, ${address.state} - ${address.pincode}\nPhone: ${address.phone}`;

export const passwordResetEmail = (user, resetUrl) => ({
  subject: "Reset your ShopSphere password",
  html: layout(
    "Reset your password",
    paragraph(`Hi ${escapeHtml(user.name)},`) +
      paragraph(
        "We received a request to reset the password of your ShopSphere account.",
      ) +
      button(resetUrl, "Reset password") +
      paragraph(
        "This link works for 15 minutes. If you did not ask for it, you can ignore this email. Your password will not change.",
      ),
  ),
  text: `Hi ${user.name},\n\nReset your ShopSphere password using this link (valid for 15 minutes):\n${resetUrl}\n\nIf you did not ask for it, ignore this email.`,
});

export const orderConfirmationEmail = (order, user) => {
  const paymentLine =
    order.paymentMethod === "cod"
      ? `Payment: Cash on delivery. Please keep ${money(order.pricing.total)} ready.`
      : "Payment: Paid online. Thank you!";

  return {
    subject: `Order confirmed: ${order.orderNumber}`,
    html: layout(
      "Thank you for your order!",
      paragraph(
        `Hi ${escapeHtml(user.name)}, your order <strong>${escapeHtml(order.orderNumber)}</strong> is confirmed.`,
      ) +
        orderSummaryHtml(order) +
        paragraph(
          `<strong>Delivering to</strong><br>${addressHtml(order.shippingAddress)}`,
        ) +
        paragraph(escapeHtml(paymentLine)) +
        button(orderUrl(order), "View your order"),
    ),
    text: `Hi ${user.name},\n\nYour order ${order.orderNumber} is confirmed.\n\n${orderSummaryText(order)}\n\nDelivering to:\n${addressText(order.shippingAddress)}\n\n${paymentLine}\n\nView your order: ${orderUrl(order)}`,
  };
};

const STATUS_MESSAGES = {
  shipped: [
    "is on its way",
    "Your order has been shipped and is on its way to you.",
  ],
  delivered: [
    "has been delivered",
    "Your order has been delivered. We hope you enjoy your purchase!",
  ],
};

export const orderStatusEmail = (order, user) => {
  const [phrase, message] = STATUS_MESSAGES[order.status] ?? [
    `is now ${order.status}`,
    `The status of your order is now ${order.status}.`,
  ];

  return {
    subject: `Your order ${order.orderNumber} ${phrase}`,
    html: layout(
      `Your order ${phrase}`,
      paragraph(`Hi ${escapeHtml(user.name)},`) +
        paragraph(escapeHtml(message)) +
        paragraph(
          `Order number: <strong>${escapeHtml(order.orderNumber)}</strong>`,
        ) +
        button(orderUrl(order), "Track your order"),
    ),
    text: `Hi ${user.name},\n\n${message}\nOrder number: ${order.orderNumber}\n\nTrack your order: ${orderUrl(order)}`,
  };
};

export const orderCancelledEmail = (order, user) => {
  const refundNote =
    order.paymentMethod === "razorpay" &&
    ["paid", "refunded"].includes(order.paymentStatus)
      ? "Your payment will be refunded to the original payment method in 5 to 7 working days."
      : "";
  const reasonNote = order.cancelReason ? `Reason: ${order.cancelReason}` : "";

  return {
    subject: `Order cancelled: ${order.orderNumber}`,
    html: layout(
      "Your order was cancelled",
      paragraph(`Hi ${escapeHtml(user.name)},`) +
        paragraph(
          `Your order <strong>${escapeHtml(order.orderNumber)}</strong> has been cancelled.`,
        ) +
        (reasonNote ? paragraph(escapeHtml(reasonNote)) : "") +
        (refundNote ? paragraph(escapeHtml(refundNote)) : "") +
        button(orderUrl(order), "View order"),
    ),
    text: `Hi ${user.name},\n\nYour order ${order.orderNumber} has been cancelled.\n${reasonNote}\n${refundNote}\n\nView order: ${orderUrl(order)}`.replace(
      /\n{3,}/g,
      "\n\n",
    ),
  };
};
