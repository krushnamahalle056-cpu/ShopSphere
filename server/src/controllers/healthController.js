import mongoose from "mongoose";

export const getHealth = (req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;

  res.status(200).json({
    success: true,
    message: "ShopSphere API is running",
    data: {
      uptimeSeconds: Math.round(process.uptime()),
      database: dbConnected ? "connected" : "disconnected",
      timestamp: new Date().toISOString(),
    },
  });
};
