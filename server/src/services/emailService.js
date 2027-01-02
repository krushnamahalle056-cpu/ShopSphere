import dns from "node:dns";
import nodemailer from "nodemailer";
import Order from "../models/Order.js";
import User from "../models/User.js";
import {
  passwordResetEmail,
  orderConfirmationEmail,
  orderStatusEmail,
  orderCancelledEmail,
} from "../utils/emailTemplates.js";

// A "transporter" that does not send anything: it only turns the email into text.
// Development only: used to print the email in the terminal when the test inbox cannot be reached.
const offlineTransporter = nodemailer.createTransport({ jsonTransport: true });

const usesTestInbox = () =>
  !process.env.SMTP_HOST && process.env.NODE_ENV !== "production";

// Finds the address of an email server using the computer's own DNS.
// On some networks (for example IPv6-only ones) the lookup nodemailer does by itself finds an
// address that the network cannot reach. The computer's own DNS knows how to get there.
const resolveWithSystemDns = async (host) => {
  try {
    const { address } = await dns.promises.lookup(host);
    return address;
  } catch {
    return host;
  }
};

const buildTransport = async ({ host, port, secure, auth }) =>
  nodemailer.createTransport({
    host: await resolveWithSystemDns(host),
    port,
    secure,
    auth,
    // The certificate is checked against the real server name, not the address
    tls: { servername: host },
    // Fail fast instead of waiting for minutes if the network blocks the connection
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });

const createTransporter = async () => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, NODE_ENV } = process.env;

  // A real email provider, when it is set in .env
  if (SMTP_HOST) {
    const port = Number(SMTP_PORT) || 587;
    return buildTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465,
      auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
    });
  }

  if (NODE_ENV === "production") {
    throw new Error(
      "Email is not set up. Add SMTP_HOST, SMTP_PORT, SMTP_USER and SMTP_PASS.",
    );
  }

  // Development: a free test inbox. These emails never reach real people.
  try {
    const account = await nodemailer.createTestAccount();
    console.log(
      "Email: using a free Ethereal test inbox. Each sent email prints a preview link here.",
    );
    return buildTransport({
      host: account.smtp.host,
      port: account.smtp.port,
      secure: account.smtp.secure,
      auth: { user: account.user, pass: account.pass },
    });
  } catch (error) {
    console.warn(
      `Email: could not reach the Ethereal test service (${error.message}). Emails will be printed in this terminal instead.`,
    );
    return offlineTransporter;
  }
};

// The transporter is made once and reused
let transporterPromise = null;
const getTransporter = () => {
  if (!transporterPromise) {
    transporterPromise = createTransporter().catch((error) => {
      transporterPromise = null; // try again next time
      throw error;
    });
  }
  return transporterPromise;
};

const printInTerminal = (info) => {
  const mail = JSON.parse(info.message);
  console.log(
    `\n--- Email (printed here, not really sent) ---\nTo: ${mail.to?.[0]?.address}\nSubject: ${mail.subject}\n\n${mail.text}\n---------------------------------------------\n`,
  );
};

const sendEmail = async ({ to, subject, html, text }) => {
  const mail = {
    from: process.env.EMAIL_FROM || "ShopSphere <no-reply@shopsphere.example>",
    to,
    subject,
    html,
    text,
  };

  const transporter = await getTransporter();
  let printOnly = transporter === offlineTransporter;
  let info;

  try {
    info = await transporter.sendMail(mail);
  } catch (error) {
    // With a real provider a failure must be reported. Only the development test inbox may fall back.
    if (!usesTestInbox()) throw error;

    console.warn(
      `Email: sending through the test inbox failed (${error.message}). Printing the email here instead.`,
    );
    info = await offlineTransporter.sendMail(mail);
    printOnly = true;
  }

  if (printOnly) {
    printInTerminal(info);
  } else {
    // Only Ethereal gives a preview link
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl)
      console.log(`Email "${subject}" sent. Preview: ${previewUrl}`);
  }

  return info;
};

// Password reset: if the email cannot be sent this throws, so the user is told
export const sendPasswordResetEmail = (user, resetUrl) =>
  sendEmail({ to: user.email, ...passwordResetEmail(user, resetUrl) });

// Order emails never throw. A failed email must not break an order.
const sendOrderEmail = async (orderId, buildMessage) => {
  try {
    const order = await Order.findById(orderId);
    if (!order) return;
    const user = await User.findById(order.user).select("name email");
    if (!user) return;

    await sendEmail({ to: user.email, ...buildMessage(order, user) });
  } catch (error) {
    console.error(
      `Could not send an email for order ${orderId}: ${error.message}`,
    );
  }
};

export const sendOrderConfirmationEmail = (orderId) =>
  sendOrderEmail(orderId, orderConfirmationEmail);

export const sendOrderStatusEmail = (orderId) =>
  sendOrderEmail(orderId, orderStatusEmail);

export const sendOrderCancelledEmail = (orderId) =>
  sendOrderEmail(orderId, orderCancelledEmail);
