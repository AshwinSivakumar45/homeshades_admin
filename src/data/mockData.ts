import { Product, Category, Service, ContactInquiry } from '../types';

export const mockCategories: Category[] = [
  {
    id: '1',
    categoryCode: 'ELEC001',
    mainCategoryName: 'Electronics',
    description: 'Consumer electronics and gadgets',
    features: ['High Quality', 'Latest Technology', 'Warranty Included'],
    isActive: true,
    createdAt: '2024-01-15T10:30:00Z',
    updatedAt: '2024-01-15T10:30:00Z'
  },
  {
    id: '2',
    categoryCode: 'FASH001',
    mainCategoryName: 'Fashion',
    description: 'Clothing and accessories for all ages',
    features: ['Trendy Designs', 'Premium Materials', 'Size Variety'],
    isActive: true,
    createdAt: '2024-01-16T14:20:00Z',
    updatedAt: '2024-01-16T14:20:00Z'
  },
  {
    id: '3',
    categoryCode: 'HOME001',
    mainCategoryName: 'Home & Garden',
    description: 'Home improvement and garden essentials',
    features: ['Durable Materials', 'Easy Installation', 'Eco-Friendly'],
    isActive: false,
    createdAt: '2024-01-17T09:15:00Z',
    updatedAt: '2024-01-17T09:15:00Z'
  }
];

export const mockProducts: Product[] = [
  {
    id: '1',
    mainCategory: '1',
    categoryName: 'Electronics',
    productCode: 'ELEC001',
    productName: 'Wireless Bluetooth Headphones',
    productDescription: 'Premium quality wireless headphones with noise cancellation',
    features: ['Noise Cancellation', '30-hour battery', 'Quick Charge'],
    benefits: ['Crystal clear audio', 'All-day comfort', 'Seamless connectivity'],
    considerations: ['Not waterproof', 'Premium pricing'],
    strikePrice: 199.99,
    price: 149.99,
    isActive: true,
    createdAt: '2024-01-15T11:30:00Z',
    updatedAt: '2024-01-15T11:30:00Z'
  },
  {
    id: '2',
    mainCategory: '2',
    categoryName: 'Fashion',
    productCode: 'FASH001',
    productName: 'Designer Cotton T-Shirt',
    productDescription: 'Comfortable and stylish cotton t-shirt',
    features: ['100% Cotton', 'Pre-shrunk', 'Multiple Colors'],
    benefits: ['Breathable fabric', 'Durable quality', 'Versatile styling'],
    considerations: ['Hand wash recommended', 'Limited sizes'],
    price: 29.99,
    isActive: true,
    createdAt: '2024-01-16T15:45:00Z',
    updatedAt: '2024-01-16T15:45:00Z'
  }
];

export const mockServices: Service[] = [
  {
    id: '1',
    serviceCode: 'CONS001',
    serviceName: 'Business Consultation',
    serviceDescription: 'Professional business consultation and strategy planning',
    category: 'Consulting',
    duration: '2 hours',
    price: 150,
    features: ['Expert Analysis', 'Custom Strategy', 'Follow-up Support'],
    isActive: true,
    createdAt: '2024-01-15T12:00:00Z',
    updatedAt: '2024-01-15T12:00:00Z'
  },
  {
    id: '2',
    serviceCode: 'TECH001',
    serviceName: 'Technical Support',
    serviceDescription: '24/7 technical support for all your IT needs',
    category: 'Technology',
    duration: '1 hour',
    price: 75,
    features: ['24/7 Support', 'Remote Assistance', 'Problem Resolution'],
    isActive: true,
    createdAt: '2024-01-16T09:30:00Z',
    updatedAt: '2024-01-16T09:30:00Z'
  }
];

export const mockContacts: ContactInquiry[] = [
  {
    id: '1',
    name: 'John Smith',
    email: 'john.smith@email.com',
    phone: '+1 (555) 123-4567',
    subject: 'Product Inquiry',
    message: 'I am interested in learning more about your wireless headphones. Could you provide more details about the warranty?',
    status: 'new',
    priority: 'medium',
    createdAt: '2024-01-15T14:30:00Z',
    updatedAt: '2024-01-15T14:30:00Z'
  },
  {
    id: '2',
    name: 'Sarah Johnson',
    email: 'sarah.j@email.com',
    phone: '+1 (555) 987-6543',
    subject: 'Service Request',
    message: 'I would like to schedule a business consultation. Please let me know your availability for next week.',
    status: 'in-progress',
    priority: 'high',
    createdAt: '2024-01-16T10:15:00Z',
    updatedAt: '2024-01-16T16:20:00Z'
  },
  {
    id: '3',
    name: 'Mike Davis',
    email: 'mike.davis@email.com',
    subject: 'Technical Issue',
    message: 'I am experiencing issues with the product I purchased last month. The device is not connecting properly.',
    status: 'resolved',
    priority: 'medium',
    createdAt: '2024-01-14T09:45:00Z',
    updatedAt: '2024-01-17T11:30:00Z'
  }
];