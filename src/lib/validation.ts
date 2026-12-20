import { z } from 'zod';
import { ORDER_STATUSES } from '@/data/delivery';

const phoneRegex = /^[+\d\s().-]{7,25}$/;

export const orderItemSchema = z.object({
  productId: z.string().min(2).max(80),
  quantity: z.number().int().min(1).max(20),
});

export const createOrderSchema = z.object({
  customerName: z.string().trim().min(2, 'Veuillez saisir votre nom complet.').max(120),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, 'Veuillez saisir un numéro de téléphone valide.'),
  whatsapp: z
    .string()
    .trim()
    .regex(phoneRegex, 'Veuillez saisir un numéro WhatsApp valide.'),
  country: z.string().trim().min(2).max(60).default('Bénin'),
  city: z.string().trim().min(2, 'Veuillez choisir ou indiquer votre ville.').max(80),
  neighborhood: z
    .string()
    .trim()
    .min(2, 'Veuillez préciser votre quartier.')
    .max(120),
  address: z
    .string()
    .trim()
    .min(4, 'Veuillez indiquer votre adresse précise ou repère.')
    .max(300),
  items: z.array(orderItemSchema).min(1).max(20),
});

export const adminLoginSchema = z.object({
  username: z.string().trim().min(2).max(64),
  password: z.string().min(8).max(128),
});

export const updateOrderSchema = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
  finalDeliveryFee: z.number().int().min(0).max(50000).nullable().optional(),
  deliveryFeeReason: z.string().trim().max(240).optional(),
  adminNotes: z.string().trim().max(600).nullable().optional(),
});

export const faqPayloadSchema = z.object({
  id: z.number().int().positive().optional(),
  question: z.string().trim().min(5).max(240),
  answer: z.string().trim().min(10).max(1500),
  sortOrder: z.number().int().min(0).max(100).optional(),
});

export const testimonialPayloadSchema = z.object({
  customerName: z.string().trim().min(2).max(80),
  city: z.string().trim().max(80).optional(),
  rating: z.number().int().min(1).max(5).optional(),
  quote: z.string().trim().min(10).max(600),
  verified: z.boolean().default(true),
});

export const deliveryZoneUpdateSchema = z.object({
  id: z.string().trim().min(2).max(60),
  estimatedFee: z.number().int().min(0).max(50000),
  note: z.string().trim().min(2).max(240).optional(),
});
