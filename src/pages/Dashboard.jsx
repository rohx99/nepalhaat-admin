import { FaUsers, FaShoppingCart } from "react-icons/fa";
import { MdHotelClass, MdDiversity1, MdContactSupport } from "react-icons/md";
import { FcMoneyTransfer } from "react-icons/fc";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import moment from "moment";
import axios from "axios";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const Dashboard = () => {
  const [counts, setCounts] = useState({
    customers: 0,
    products: 0,
    users: 0,
    orders: 0,
    totalPrice: 0,
  });
  const [chartData, setchartData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const getCounts = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/dashboard/counts`
      );

      if (response.data.success) {
        setCounts(response.data.counts);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const getChartData = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/dashboard/chart/data`
      );
      if (response.data.success) {
        const cd = response.data.chartData.map((d) => {
          return {
            date: d.date,
            revenue: d.revenue,
            orders: d.orders,
          };
        });
        setchartData(cd || []);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        await Promise.all([getCounts(), getChartData()]);
      } catch (error) {
        console.log(error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  if (isLoading) {
    return (
      <div>
        {/* Skeleton Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="bg-white p-6 rounded-2xl shadow-md flex items-center justify-between animate-pulse"
            >
              <div>
                <div className="h-8 bg-gray-200 rounded w-20 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-32"></div>
              </div>
              <div className="bg-gray-200 p-3 rounded-full w-12 h-12"></div>
            </div>
          ))}
        </div>

        {/* Skeleton Line Chart Section */}
        <div className="bg-white p-6 rounded-2xl shadow-lg relative overflow-hidden animate-pulse">
          {/* Decorative gradient header strip skeleton */}
          <div className="absolute top-0 left-0 w-full h-2 bg-gray-200 rounded-t-2xl"></div>

          <div className="flex justify-between items-center mb-6">
            <div className="h-6 bg-gray-200 rounded w-52"></div>
            <div className="flex justify-between items-center w-36 space-x-4">
              <div className="flex items-center space-x-1">
                <div className="h-3 w-3 bg-gray-200 rounded-full"></div>
                <div className="h-4 bg-gray-200 rounded w-16"></div>
              </div>
              <div className="flex items-center space-x-1">
                <div className="h-3 w-3 bg-gray-200 rounded-full"></div>
                <div className="h-4 bg-gray-200 rounded w-16"></div>
              </div>
            </div>
          </div>

          <div className="h-80 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  const stats = [
    {
      title: "Staff",
      link: "/staff",
      value: `${counts.users}`,
      icon: <FaUsers className="text-blue-600 text-3xl" />,
    },
    {
      title: "Orders",
      link: "/orders",
      value: `${counts.orders}`,
      icon: <FaShoppingCart className="text-yellow-500 text-3xl" />,
    },
    {
      title: "Products",
      link: "/products",
      value: `${counts.products}`,
      icon: <MdHotelClass className="text-teal-600 text-3xl" />,
    },
    {
      title: "Customers",
      link: "/customers",
      value: `${counts.customers}`,
      icon: <MdDiversity1 className="text-red-600 text-3xl" />,
    },
    {
      title: "Customer Enquiry",
      link: "/contact-enquiry",
      value: "0",
      icon: <MdContactSupport className="text-gray-600 text-3xl" />,
    },
    {
      title: "Revenue",
      link: "/dashboard",
      value: `₹${counts.totalPrice}`,
      icon: <FcMoneyTransfer className="text-green-700 text-3xl" />,
    },
  ];

  return (
    <div>
      {/* Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
        {stats.map((stat, index) => (
          <Link to={`${stat.link}`} key={index}>
            <div className="bg-white p-6 rounded-2xl shadow-md flex items-center justify-between hover:shadow-lg transition-shadow">
              <div>
                <p className="text-2xl font-bold text-gray-700 mb-1">
                  {stat.value}
                </p>
                <h2 className="text-[#632d90] font-semibold text-md">
                  {stat.title}
                </h2>
              </div>
              <div className="bg-gray-100 p-3 rounded-full">{stat.icon}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Line Chart Section */}
      <div className="bg-white p-6 rounded-2xl shadow-lg relative overflow-hidden">
        {/* Decorative gradient header strip */}
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 via-green-400 to-purple-500 rounded-t-2xl"></div>

        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-800 mb-6 flex items-center gap-2">
            📊 Revenue & Orders Overview
          </h2>
          <div className="flex justify-between items-center w-36">
            <p className="text-xs flex justify-between items-center">
              {" "}
              <span className="bg-[#2563eb] h-3 w-3 me-1 rounded-full" />
              Revenue
            </p>
            <p className="text-xs flex justify-between items-center">
              {" "}
              <span className="bg-[#16a34a] h-3 w-3 me-1 rounded-full" />
              Order
            </p>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={chartData}>
            {/* Subtle background grid */}
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            {/* X & Y Axis styling */}
            <XAxis
              dataKey="date"
              tickFormatter={(str) => moment(str).format("D MMM")} // e.g., "4 Jul"
              stroke="#6b7280"
              tickLine={false}
              interval="preserveStartEnd" // only show first & last by default
              minTickGap={20} // auto-hide overlapping ticks
            />
            <YAxis stroke="#6b7280" tickLine={false} />
            {/* Tooltip with custom style */}
            <Tooltip
              labelFormatter={(str) => moment(str).format("DD MMM YYYY")}
              contentStyle={{
                backgroundColor: "white",
                borderRadius: "10px",
                border: "1px solid #e5e7eb",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
              }}
            />
            {/* Legend for clarity */}
            <Line
              type="monotone"
              dataKey="revenue"
              stroke="url(#revenueGradient)"
              strokeWidth={3}
              dot={{ fill: "#2563eb", r: 2 }}
              activeDot={{ r: 7 }}
              name="Revenue"
            />
            <Line
              type="monotone"
              dataKey="orders"
              stroke="url(#ordersGradient)"
              strokeWidth={3}
              dot={{ fill: "#16a34a", r: 2 }}
              activeDot={{ r: 7 }}
              name="Orders"
            />
            {/* Define gradients */}
            <defs>
              <linearGradient id="revenueGradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#9333ea" />
              </linearGradient>
              <linearGradient id="ordersGradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#22c55e" />
                <stop offset="100%" stopColor="#14b8a6" />
              </linearGradient>
            </defs>
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Dashboard;
